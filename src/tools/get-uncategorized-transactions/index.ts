// Orchestrator for get-uncategorized-transactions tool

import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { GetTransactionsMapper } from '../get-transactions/transaction-mapper.js';
import { success, errorFromCatch } from '../../utils/response.js';
import { getDateRange } from '../../utils.js';
import { GetUncategorizedTransactionsInputParser } from './input-parser.js';
import { GetUncategorizedTransactionsDataFetcher } from './data-fetcher.js';
import { GetUncategorizedTransactionsReportGenerator } from './report-generator.js';
import {
  GetUncategorizedTransactionsArgsSchema,
  type GetUncategorizedTransactionsArgs,
  type ToolInput,
} from '../../types.js';

export const schema = {
  name: 'get-uncategorized-transactions',
  description: 'Get uncategorized transactions for an account within an optional date range',
  inputSchema: toJSONSchema(GetUncategorizedTransactionsArgsSchema) as ToolInput,
};

export async function handler(args: GetUncategorizedTransactionsArgs): Promise<CallToolResult> {
  try {
    const input = new GetUncategorizedTransactionsInputParser().parse(args);
    const { accountId, startDate, endDate, limit } = input;
    const { startDate: start, endDate: end } = getDateRange(startDate, endDate);

    const transactions = await new GetUncategorizedTransactionsDataFetcher().fetch(accountId, start, end);
    let filtered = transactions.filter((transaction) => {
      if (transaction.category) return false;
      // # Reason: UI treats linked transfers as transfer rows, not uncategorized work items.
      if (transaction.transfer_id) return false;
      // # Reason: Parent/child split artifacts should not appear as uncategorized queue items.
      if (transaction.is_parent || transaction.is_child) return false;
      if (transaction.parent_id) return false;
      if (transaction.subtransactions && transaction.subtransactions.length > 0) return false;
      // # Reason: System adjustment/deleted rows are not actionable categorization tasks.
      if (transaction.starting_balance_flag) return false;
      if (transaction.tombstone) return false;
      return true;
    });

    if (limit && filtered.length > limit) {
      filtered = filtered.slice(0, limit);
    }

    const mapped = new GetTransactionsMapper().map(filtered);

    const filterDescription = [
      `Account: ${accountId}`,
      startDate || endDate ? `Date range: ${start} to ${end}` : null,
    ]
      .filter(Boolean)
      .join(', ');

    const markdown = new GetUncategorizedTransactionsReportGenerator().generate(
      mapped,
      filterDescription,
      filtered.length,
      transactions.length
    );
    return success(markdown);
  } catch (err) {
    return errorFromCatch(err);
  }
}
