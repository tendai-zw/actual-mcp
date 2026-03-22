// Generates the response/report for get-uncategorized-transactions tool

import type { UncategorizedTransactionsReportRow } from './types.js';

export class GetUncategorizedTransactionsReportGenerator {
  generate(
    mappedTransactions: UncategorizedTransactionsReportRow[],
    filterDescription: string,
    filteredCount: number,
    totalCount: number
  ): string {
    const header =
      '| ID | Date | Payee | Category | Amount | Cleared | Notes |\n| ---- | ----- | -------- | ------ | ----- | ------- | ----- |\n';
    const rows = mappedTransactions
      .map((t) => `| ${t.id} | ${t.date} | ${t.payee} | ${t.category} | ${t.amount} | ${t.cleared} | ${t.notes} |`)
      .join('\n');
    return `# Uncategorized Transactions\n\n${filterDescription}\nMatching Transactions: ${filteredCount}/${totalCount}\n\n${header}${rows}`;
  }
}
