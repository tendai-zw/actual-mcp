// Orchestrator for get-cashflow-summary tool

import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { successWithContent, errorFromCatch } from '../../utils/response.js';
import { getDateRange } from '../../utils.js';
import { GetCashflowSummaryInputParser } from './input-parser.js';
import { GetCashflowSummaryDataFetcher } from './data-fetcher.js';
import { GetCashflowSummaryReportGenerator } from './report-generator.js';
import { GetCashflowSummaryArgsSchema, type GetCashflowSummaryArgs, type ToolInput } from '../../types.js';
import type { CashflowSummaryResult } from './types.js';

export const schema = {
  name: 'get-cashflow-summary',
  description: 'Summarize income, expenses, and net cashflow for a date range',
  inputSchema: toJSONSchema(GetCashflowSummaryArgsSchema) as ToolInput,
};

export async function handler(args: GetCashflowSummaryArgs): Promise<CallToolResult> {
  try {
    const input = new GetCashflowSummaryInputParser().parse(args);
    const { accountId, startDate, endDate } = input;
    const { startDate: start, endDate: end } = getDateRange(startDate, endDate);

    const { accounts, transactions } = await new GetCashflowSummaryDataFetcher().fetchAll(accountId, start, end);
    const summary: CashflowSummaryResult = transactions.reduce(
      (acc, transaction) => {
        if (transaction.amount >= 0) {
          acc.totalIncome += transaction.amount;
        } else {
          acc.totalExpenses += Math.abs(transaction.amount);
        }
        acc.transactionCount += 1;
        return acc;
      },
      {
        totalIncome: 0,
        totalExpenses: 0,
        net: 0,
        transactionCount: 0,
      }
    );

    summary.net = summary.totalIncome - summary.totalExpenses;

    const accountLabel = accountId
      ? `Account: ${accounts.find((account) => account.id === accountId)?.name || accountId}`
      : 'Accounts: All on-budget accounts';
    const dateRange = `Date range: ${start} to ${end}`;

    const markdown = new GetCashflowSummaryReportGenerator().generate(summary, accountLabel, dateRange);
    return successWithContent({ type: 'text', text: markdown });
  } catch (err) {
    return errorFromCatch(err);
  }
}
