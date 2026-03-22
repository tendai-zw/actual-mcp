// ----------------------------
// GET CASHFLOW SUMMARY TOOL TESTS
// ----------------------------

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as accounts from '../../core/data/fetch-accounts.js';
import * as transactions from '../../core/data/fetch-transactions.js';
import type { GetCashflowSummaryArgs } from '../../types.js';
import type { Transaction } from '../../core/types/domain.js';

vi.mock('../../core/data/fetch-accounts.js', () => ({
  fetchAllAccounts: vi.fn(),
}));

vi.mock('../../core/data/fetch-transactions.js', () => ({
  fetchTransactionsForAccount: vi.fn(),
  fetchAllOnBudgetTransactions: vi.fn(),
}));

describe('get-cashflow-summary tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('schema', () => {
    it('should have correct tool name and description', () => {
      expect(schema.name).toBe('get-cashflow-summary');
      expect(schema.description).toContain('cashflow');
    });
  });

  describe('handler - success cases', () => {
    it('should summarize cashflow for a specific account', async () => {
      vi.mocked(accounts.fetchAllAccounts).mockResolvedValue([{ id: 'account-1', name: 'Checking' }]);
      const txs: Transaction[] = [
        { id: 'tx-1', account: 'account-1', date: '2024-01-02', amount: 10000 },
        { id: 'tx-2', account: 'account-1', date: '2024-01-03', amount: -3000 },
      ];
      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue(txs);

      const args: GetCashflowSummaryArgs = {
        accountId: 'account-1',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Account: Checking');
      expect((result.content[0] as { text: string }).text).toContain('$100.00');
      expect((result.content[0] as { text: string }).text).toContain('$30.00');
      expect((result.content[0] as { text: string }).text).toContain('$70.00');
    });

    it('should summarize cashflow for all on-budget accounts by default', async () => {
      vi.mocked(accounts.fetchAllAccounts).mockResolvedValue([{ id: 'account-1', name: 'Checking' }]);
      const txs: Transaction[] = [{ id: 'tx-3', account: 'account-1', date: '2024-01-05', amount: 5000 }];
      vi.mocked(transactions.fetchAllOnBudgetTransactions).mockResolvedValue(txs);

      const args: GetCashflowSummaryArgs = {};

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Accounts: All on-budget accounts');
    });
  });

  describe('handler - failure cases', () => {
    it('should return error when accountId is invalid', async () => {
      const args = { accountId: 123 } as unknown as GetCashflowSummaryArgs;

      const result = await handler(args);

      expect(result.isError).toBe(true);
      expect((result.content[0] as { text: string }).text).toContain('accountId');
    });
  });
});
