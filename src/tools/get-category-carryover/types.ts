export interface CategoryCarryoverParsedInput {
  month: string;
  minCarryover?: number;
  groupId?: string;
  includeZero: boolean;
}

export interface CategoryCarryoverReportRow {
  category: string;
  group: string;
  carryover: string;
  budgeted: string;
  spent: string;
  balance: string;
}
