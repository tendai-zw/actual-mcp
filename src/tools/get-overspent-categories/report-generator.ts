// Generates the response/report for get-overspent-categories tool

import type { OverspentCategoryReportRow } from './types.js';

export class GetOverspentCategoriesReportGenerator {
  generate(
    mappedRows: OverspentCategoryReportRow[],
    filterDescription: string,
    filteredCount: number,
    totalCount: number
  ): string {
    const header =
      '| Category | Group | Budgeted | Spent | Balance | Overspent |\n| -------- | ----- | -------- | ----- | ------- | --------- |\n';
    const rows = mappedRows
      .map(
        (row) =>
          `| ${row.category} | ${row.group} | ${row.budgeted} | ${row.spent} | ${row.balance} | ${row.overspent} |`
      )
      .join('\n');
    return `# Overspent Categories\n\n${filterDescription}\nMatching Categories: ${filteredCount}/${totalCount}\n\n${header}${rows}`;
  }
}
