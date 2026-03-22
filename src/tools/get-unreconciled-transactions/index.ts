// Orchestrator for get-unreconciled-transactions tool

import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { GetTransactionsMapper } from '../get-transactions/transaction-mapper.js';
import { success, errorFromCatch } from '../../utils/response.js';
import { getDateRange } from '../../utils.js';
import { GetUnreconciledTransactionsInputParser } from './input-parser.js';
import { GetUnreconciledTransactionsDataFetcher } from './data-fetcher.js';
import { GetUnreconciledTransactionsReportGenerator } from './report-generator.js';
import {
  GetUnreconciledTransactionsArgsSchema,
  type GetUnreconciledTransactionsArgs,
  type ToolInput,
} from '../../types.js';

export const schema = {
  name: 'get-unreconciled-transactions',
  description: 'Get unreconciled transactions for an account within an optional date range',
  inputSchema: toJSONSchema(GetUnreconciledTransactionsArgsSchema) as ToolInput,
};

export async function handler(args: GetUnreconciledTransactionsArgs): Promise<CallToolResult> {
  try {
    const input = new GetUnreconciledTransactionsInputParser().parse(args);
    const { accountId, startDate, endDate, limit } = input;
    const { startDate: start, endDate: end } = getDateRange(startDate, endDate);

    const transactions = await new GetUnreconciledTransactionsDataFetcher().fetch(accountId, start, end);
    let filtered = transactions.filter((transaction) => !transaction.reconciled);

    if (limit && filtered.length > limit) {
      filtered = filtered.slice(0, limit);
    }

    const mapped = new GetTransactionsMapper().map(filtered);

    const filterDescription = [
      `Account: ${accountId}`,
      startDate || endDate ? `Date range: ${startDate} to ${endDate}` : null,
    ]
      .filter(Boolean)
      .join(', ');

    const markdown = new GetUnreconciledTransactionsReportGenerator().generate(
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
