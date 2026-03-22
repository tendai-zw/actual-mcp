// Generates the response/report for get-unreconciled-transactions tool

import type { UnreconciledTransactionsReportRow } from './types.js';

export class GetUnreconciledTransactionsReportGenerator {
  generate(
    mappedTransactions: UnreconciledTransactionsReportRow[],
    filterDescription: string,
    filteredCount: number,
    totalCount: number
  ): string {
    const header =
      '| ID | Date | Payee | Category | Amount | Cleared | Notes |\n| ---- | ----- | -------- | ------ | ----- | ------- | ----- |\n';
    const rows = mappedTransactions
      .map((t) => `| ${t.id} | ${t.date} | ${t.payee} | ${t.category} | ${t.amount} | ${t.cleared} | ${t.notes} |`)
      .join('\n');
    return `# Unreconciled Transactions\n\n${filterDescription}\nMatching Transactions: ${filteredCount}/${totalCount}\n\n${header}${rows}`;
  }
}
