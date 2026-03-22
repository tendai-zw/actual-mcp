export interface LargeTransactionsParsedInput {
  accountId: string;
  minAmount: number;
  startDate?: string;
  endDate?: string;
  limit?: number;
}

export interface LargeTransactionsReportRow {
  id: string;
  date: string;
  payee: string;
  category: string;
  amount: string;
  notes: string;
  cleared: boolean;
}
