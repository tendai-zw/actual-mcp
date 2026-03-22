// ----------------------------
// GET UNRECONCILED TRANSACTIONS TOOL TESTS
// ----------------------------

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as transactions from '../../core/data/fetch-transactions.js';
import type { Transaction } from '../../core/types/domain.js';
import type { GetUnreconciledTransactionsArgs } from '../../types.js';

vi.mock('../../core/data/fetch-transactions.js', () => ({
  fetchTransactionsForAccount: vi.fn(),
}));

const baseTransaction: Transaction = {
  id: 'tx-1',
  account: 'account-1',
  date: '2024-01-02',
  amount: 1200,
  payee: 'payee-1',
  cleared: true,
};

describe('get-unreconciled-transactions tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('schema', () => {
    it('should have correct tool name and description', () => {
      expect(schema.name).toBe('get-unreconciled-transactions');
      expect(schema.description).toContain('unreconciled transactions');
    });

    it('should require accountId', () => {
      expect(schema.inputSchema.required).toEqual(['accountId']);
    });
  });

  describe('handler - success cases', () => {
    it('should return only unreconciled transactions', async () => {
      const reconciled: Transaction = { ...baseTransaction, id: 'tx-2', reconciled: true };
      const unreconciled: Transaction = { ...baseTransaction, id: 'tx-3', reconciled: false };
      const missingFlag: Transaction = { ...baseTransaction, id: 'tx-4' };

      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue([
        reconciled,
        unreconciled,
        missingFlag,
      ]);

      const args: GetUnreconciledTransactionsArgs = {
        accountId: 'account-1',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Transactions: 2/3');
      expect((result.content[0] as { text: string }).text).toContain('Account: account-1');
    });

    it('should return an empty list when all transactions are reconciled', async () => {
      const reconciled: Transaction = { ...baseTransaction, id: 'tx-5', reconciled: true };
      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue([reconciled]);

      const args: GetUnreconciledTransactionsArgs = {
        accountId: 'account-1',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Transactions: 0/1');
    });
  });

  describe('handler - failure cases', () => {
    it('should return error when accountId is missing', async () => {
      const args = {} as GetUnreconciledTransactionsArgs;

      const result = await handler(args);

      expect(result.isError).toBe(true);
      expect((result.content[0] as { text: string }).text).toContain('accountId');
    });
  });
});
