// Orchestrator for get-transfers tool

import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { GetTransactionsMapper } from '../get-transactions/transaction-mapper.js';
import { success, errorFromCatch } from '../../utils/response.js';
import { getDateRange } from '../../utils.js';
import { GetTransfersInputParser } from './input-parser.js';
import { GetTransfersDataFetcher } from './data-fetcher.js';
import { GetTransfersReportGenerator } from './report-generator.js';
import { GetTransfersArgsSchema, type GetTransfersArgs, type ToolInput } from '../../types.js';

export const schema = {
  name: 'get-transfers',
  description: 'Get transfer transactions for an account within an optional date range',
  inputSchema: toJSONSchema(GetTransfersArgsSchema) as ToolInput,
};

export async function handler(args: GetTransfersArgs): Promise<CallToolResult> {
  try {
    const input = new GetTransfersInputParser().parse(args);
    const { accountId, startDate, endDate, limit } = input;
    const { startDate: start, endDate: end } = getDateRange(startDate, endDate);

    const transactions = await new GetTransfersDataFetcher().fetch(accountId, start, end);
    let filtered = transactions.filter((transaction) => Boolean(transaction.transfer_id));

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

    const markdown = new GetTransfersReportGenerator().generate(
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
