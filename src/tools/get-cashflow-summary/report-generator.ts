// Generates the response/report for get-cashflow-summary tool

import { formatAmount } from '../../utils.js';
import type { CashflowSummaryResult } from './types.js';

export class GetCashflowSummaryReportGenerator {
  generate(summary: CashflowSummaryResult, accountLabel: string, dateRange: string): string {
    return `# Cashflow Summary

${accountLabel}
${dateRange}

- Total income: ${formatAmount(summary.totalIncome)}
- Total expenses: ${formatAmount(summary.totalExpenses)}
- Net: ${formatAmount(summary.net)}
- Transactions: ${summary.transactionCount}`;
  }
}
