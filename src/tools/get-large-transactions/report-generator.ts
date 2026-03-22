// Generates the response/report for get-large-transactions tool

import type { LargeTransactionsReportRow } from './types.js';

export class GetLargeTransactionsReportGenerator {
  generate(
    mappedTransactions: LargeTransactionsReportRow[],
    filterDescription: string,
    filteredCount: number,
    totalCount: number
  ): string {
    const header =
      '| ID | Date | Payee | Category | Amount | Cleared | Notes |\n| ---- | ----- | -------- | ------ | ----- | ------- | ----- |\n';
    const rows = mappedTransactions
      .map((t) => `| ${t.id} | ${t.date} | ${t.payee} | ${t.category} | ${t.amount} | ${t.cleared} | ${t.notes} |`)
      .join('\n');
    return `# Large Transactions\n\n${filterDescription}\nMatching Transactions: ${filteredCount}/${totalCount}\n\n${header}${rows}`;
  }
}
