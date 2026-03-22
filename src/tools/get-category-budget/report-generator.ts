// Generates the response/report for get-category-budget tool

import type { CategoryBudgetReportRow } from './types.js';

export class GetCategoryBudgetReportGenerator {
  generate(
    mappedRows: CategoryBudgetReportRow[],
    filterDescription: string,
    filteredCount: number,
    totalCount: number
  ): string {
    const header =
      '| Category | Group | Type | Budgeted | Spent | Balance | Carryover | Received |\n| -------- | ----- | ---- | -------- | ----- | ------- | --------- | -------- |\n';
    const rows = mappedRows
      .map(
        (row) =>
          `| ${row.category} | ${row.group} | ${row.type} | ${row.budgeted} | ${row.spent} | ${row.balance} | ${row.carryover} | ${row.received} |`
      )
      .join('\n');
    return `# Category Budget\n\n${filterDescription}\nMatching Categories: ${filteredCount}/${totalCount}\n\n${header}${rows}`;
  }
}
