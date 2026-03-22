// Orchestrator for get-large-transactions tool

import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { GetTransactionsMapper } from '../get-transactions/transaction-mapper.js';
import { success, errorFromCatch } from '../../utils/response.js';
import { getDateRange } from '../../utils.js';
import { GetLargeTransactionsInputParser } from './input-parser.js';
import { GetLargeTransactionsDataFetcher } from './data-fetcher.js';
import { GetLargeTransactionsReportGenerator } from './report-generator.js';
import { GetLargeTransactionsArgsSchema, type GetLargeTransactionsArgs, type ToolInput } from '../../types.js';

export const schema = {
  name: 'get-large-transactions',
  description: 'Get transactions over a minimum absolute amount for an account',
  inputSchema: toJSONSchema(GetLargeTransactionsArgsSchema) as ToolInput,
};

export async function handler(args: GetLargeTransactionsArgs): Promise<CallToolResult> {
  try {
    const input = new GetLargeTransactionsInputParser().parse(args);
    const { accountId, minAmount, startDate, endDate, limit } = input;
    const { startDate: start, endDate: end } = getDateRange(startDate, endDate);

    const transactions = await new GetLargeTransactionsDataFetcher().fetch(accountId, start, end);
    let filtered = transactions.filter((transaction) => Math.abs(transaction.amount) >= minAmount * 100);

    if (limit && filtered.length > limit) {
      filtered = filtered.slice(0, limit);
    }

    const mapped = new GetTransactionsMapper().map(filtered);

    const filterDescription = [
      `Account: ${accountId}`,
      `Min amount: $${minAmount.toFixed(2)}`,
      startDate || endDate ? `Date range: ${startDate} to ${endDate}` : null,
    ]
      .filter(Boolean)
      .join(', ');

    const markdown = new GetLargeTransactionsReportGenerator().generate(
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
