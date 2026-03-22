export interface UncategorizedTransactionsParsedInput {
  accountId: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
}

export interface UncategorizedTransactionsReportRow {
  id: string;
  date: string;
  payee: string;
  category: string;
  amount: string;
  notes: string;
  cleared: boolean;
}
