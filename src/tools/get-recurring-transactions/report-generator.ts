// Generates the response/report for get-recurring-transactions tool

import type { RecurringTransactionsReportRow } from './types.js';

export class GetRecurringTransactionsReportGenerator {
  generate(
    mappedSchedules: RecurringTransactionsReportRow[],
    filterDescription: string,
    filteredCount: number,
    totalCount: number
  ): string {
    const header =
      '| ID | Name | Next Date | Account | Payee | Amount | Completed |\n| ---- | ---- | --------- | ------- | ----- | ------ | --------- |\n';
    const rows = mappedSchedules
      .map(
        (s) =>
          `| ${s.id} | ${s.name} | ${s.nextDate} | ${s.account} | ${s.payee} | ${s.amount} | ${s.completed} |`
      )
      .join('\n');
    return `# Recurring Transactions\n\n${filterDescription}\nMatching Schedules: ${filteredCount}/${totalCount}\n\n${header}${rows}`;
  }
}
