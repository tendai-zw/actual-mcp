// Fetches accounts and transactions for get-cashflow-summary tool

import { fetchAllAccounts } from '../../core/data/fetch-accounts.js';
import { fetchTransactionsForAccount, fetchAllOnBudgetTransactions } from '../../core/data/fetch-transactions.js';
import type { Account, Transaction } from '../../core/types/domain.js';

export class GetCashflowSummaryDataFetcher {
  async fetchAll(
    accountId: string | undefined,
    start: string,
    end: string
  ): Promise<{
    accounts: Account[];
    transactions: Transaction[];
  }> {
    const accounts = await fetchAllAccounts();
    let transactions: Transaction[] = [];
    if (accountId) {
      transactions = await fetchTransactionsForAccount(accountId, start, end);
    } else {
      transactions = await fetchAllOnBudgetTransactions(accounts, start, end);
    }
    return { accounts, transactions };
  }
}
