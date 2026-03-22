export interface RecurringTransactionsParsedInput {
  accountId?: string;
  startDate?: string;
  endDate?: string;
  includeCompleted: boolean;
  limit?: number;
}

export interface RecurringTransactionsReportRow {
  id: string;
  name: string;
  nextDate: string;
  account: string;
  payee: string;
  amount: string;
  completed: boolean;
}
