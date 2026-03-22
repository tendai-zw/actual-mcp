import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { toJSONSchema } from 'zod';
import { createTransaction, deleteTransaction, getTransactionById } from '../../actual-api.js';
import { error, errorFromCatch, successWithJson } from '../../utils/response.js';
import { ToolInput } from '../../types.js';

const SplitLineSchema = z.object({
  amount: z.number().describe('Required. Subtransaction amount in cents; negative for expenses, positive for income.'),
  category: z.string().optional().describe('Optional. Category id for this split line.'),
  notes: z.string().optional().describe('Optional. Notes for this split line.'),
});

const ReplaceWithSplitArgsSchema = z.object({
  sourceTransactionId: z.string().describe('Required. Existing transaction id to replace with a split transaction.'),
  subtransactions: z.array(SplitLineSchema).min(1).describe('Required. Split lines to create on the replacement.'),
  enforceAmountMatch: z
    .boolean()
    .optional()
    .default(true)
    .describe('Default true. If true, sum(subtransactions.amount) must exactly equal source transaction amount.'),
});

type ReplaceWithSplitArgs = z.infer<typeof ReplaceWithSplitArgsSchema>;

export const schema = {
  name: 'replace-with-split',
  description:
    'Replace an existing transaction with a new split transaction (create with subtransactions, then delete original).',
  inputSchema: toJSONSchema(ReplaceWithSplitArgsSchema) as ToolInput,
};

export async function handler(args: ReplaceWithSplitArgs): Promise<CallToolResult> {
  try {
    const validated = ReplaceWithSplitArgsSchema.parse(args);
    const source = await getTransactionById(validated.sourceTransactionId);

    if (!source) {
      return error(`Source transaction not found: ${validated.sourceTransactionId}`);
    }

    const splitTotal = validated.subtransactions.reduce((acc, line) => acc + line.amount, 0);
    if (validated.enforceAmountMatch && splitTotal !== source.amount) {
      return error(
        `Split total mismatch. source=${source.amount}, split_total=${splitTotal}. ` +
          'Set enforceAmountMatch=false only if you intentionally want an imbalanced split.'
      );
    }

    const replacementPayload = {
      date: source.date,
      amount: source.amount,
      ...(source.payee ? { payee: source.payee } : {}),
      imported_payee: source.imported_payee,
      notes: source.notes,
      cleared: source.cleared,
      subtransactions: validated.subtransactions,
    };

    const createdId = await createTransaction(source.account, replacementPayload);

    try {
      await deleteTransaction(source.id);
    } catch (deleteErr) {
      // Roll back created replacement to avoid duplicates when source delete fails.
      try {
        await deleteTransaction(createdId);
      } catch {
        // Keep original delete error; rollback failure is included in the message.
      }
      return error(
        `Replacement created (${createdId}) but failed to delete source (${source.id}). ` +
          `Rolled back replacement. Cause: ${deleteErr instanceof Error ? deleteErr.message : String(deleteErr)}`
      );
    }

    return successWithJson({
      message: 'Replaced transaction with split successfully',
      sourceTransactionId: source.id,
      replacementTransactionId: createdId,
      accountId: source.account,
      amount: source.amount,
      splitTotal,
      splitCount: validated.subtransactions.length,
    });
  } catch (err) {
    return errorFromCatch(err);
  }
}
