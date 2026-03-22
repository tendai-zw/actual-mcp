// Generates the response/report for get-category-carryover tool

import type { CategoryCarryoverReportRow } from './types.js';

export class GetCategoryCarryoverReportGenerator {
  generate(
    mappedRows: CategoryCarryoverReportRow[],
    filterDescription: string,
    filteredCount: number,
    totalCount: number
  ): string {
    const header =
      '| Category | Group | Carryover | Budgeted | Spent | Balance |\n| -------- | ----- | --------- | -------- | ----- | ------- |\n';
    const rows = mappedRows
      .map(
        (row) =>
          `| ${row.category} | ${row.group} | ${row.carryover} | ${row.budgeted} | ${row.spent} | ${row.balance} |`
      )
      .join('\n');
    return `# Category Carryover\n\n${filterDescription}\nMatching Categories: ${filteredCount}/${totalCount}\n\n${header}${rows}`;
  }
}
