// Orchestrator for get-recurring-transactions tool

import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { success, errorFromCatch } from '../../utils/response.js';
import { formatAmount, formatDate, getDateRange } from '../../utils.js';
import { GetRecurringTransactionsInputParser } from './input-parser.js';
import { GetRecurringTransactionsDataFetcher } from './data-fetcher.js';
import { GetRecurringTransactionsReportGenerator } from './report-generator.js';
import {
  GetRecurringTransactionsArgsSchema,
  type GetRecurringTransactionsArgs,
  type ToolInput,
} from '../../types.js';
import type { APIScheduleEntity } from '@actual-app/api/@types/loot-core/src/server/api-models.js';
import type { RecurringTransactionsReportRow } from './types.js';

function formatScheduleAmount(amount: APIScheduleEntity['amount']): string {
  if (amount === undefined) {
    return '(No amount)';
  }
  if (typeof amount === 'number') {
    return formatAmount(amount);
  }
  return `${formatAmount(amount.num1)} - ${formatAmount(amount.num2)}`;
}

export const schema = {
  name: 'get-recurring-transactions',
  description: 'Get recurring transaction schedules with optional filtering',
  inputSchema: toJSONSchema(GetRecurringTransactionsArgsSchema) as ToolInput,
};

export async function handler(args: GetRecurringTransactionsArgs): Promise<CallToolResult> {
  try {
    const input = new GetRecurringTransactionsInputParser().parse(args);
    const { accountId, startDate, endDate, includeCompleted, limit } = input;
    const { startDate: start, endDate: end } = getDateRange(startDate, endDate);

    const { schedules, accountsById, payeesById } = await new GetRecurringTransactionsDataFetcher().fetchAll();
    let filtered = schedules.filter((schedule) => (includeCompleted ? true : !schedule.completed));

    if (accountId) {
      filtered = filtered.filter((schedule) => schedule.account === accountId);
    }

    if (startDate || endDate) {
      filtered = filtered.filter((schedule) => {
        if (!schedule.next_date) {
          return false;
        }
        return schedule.next_date >= start && schedule.next_date <= end;
      });
    }

    if (limit && filtered.length > limit) {
      filtered = filtered.slice(0, limit);
    }

    const mapped: RecurringTransactionsReportRow[] = filtered.map((schedule) => {
      const accountName = schedule.account ? accountsById[schedule.account]?.name : undefined;
      const payeeName = schedule.payee ? payeesById[schedule.payee]?.name : undefined;
      return {
        id: schedule.id,
        name: schedule.name || '(Unnamed schedule)',
        nextDate: schedule.next_date ? formatDate(schedule.next_date) : '(No next date)',
        account: accountName || schedule.account || '(Unknown account)',
        payee: payeeName || schedule.payee || '(Unknown payee)',
        amount: formatScheduleAmount(schedule.amount),
        completed: schedule.completed ?? false,
      };
    });

    const filterDescription = [
      accountId ? `Account: ${accountId}` : 'Account: All',
      startDate || endDate ? `Next date range: ${startDate} to ${endDate}` : null,
      includeCompleted ? 'Including completed' : 'Excluding completed',
    ]
      .filter(Boolean)
      .join(', ');

    const markdown = new GetRecurringTransactionsReportGenerator().generate(
      mapped,
      filterDescription,
      filtered.length,
      schedules.length
    );
    return success(markdown);
  } catch (err) {
    return errorFromCatch(err);
  }
}
