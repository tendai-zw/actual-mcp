export interface CategoryBudgetParsedInput {
  month: string;
  categoryId?: string;
  groupId?: string;
  includeIncome: boolean;
}

export interface CategoryBudgetReportRow {
  category: string;
  group: string;
  type: string;
  budgeted: string;
  spent: string;
  balance: string;
  carryover: string;
  received: string;
}
