export interface OverspentCategoriesParsedInput {
  month: string;
  minOverspent?: number;
  groupId?: string;
}

export interface OverspentCategoryReportRow {
  category: string;
  group: string;
  budgeted: string;
  spent: string;
  balance: string;
  overspent: string;
}
