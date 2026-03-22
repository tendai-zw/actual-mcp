export interface UnreconciledTransactionsParsedInput {
  accountId: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
}

export interface UnreconciledTransactionsReportRow {
  id: string;
  date: string;
  payee: string;
  category: string;
  amount: string;
  notes: string;
  cleared: boolean;
}
