export interface CashflowSummaryParsedInput {
  accountId?: string;
  startDate?: string;
  endDate?: string;
}

export interface CashflowSummaryResult {
  totalIncome: number;
  totalExpenses: number;
  net: number;
  transactionCount: number;
}
