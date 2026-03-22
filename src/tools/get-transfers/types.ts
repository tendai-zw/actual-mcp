export interface TransfersParsedInput {
  accountId: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
}

export interface TransfersReportRow {
  id: string;
  date: string;
  payee: string;
  category: string;
  amount: string;
  notes: string;
  cleared: boolean;
}
