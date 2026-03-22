// ----------------------------
// GET LARGE TRANSACTIONS TOOL TESTS
// ----------------------------

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as transactions from '../../core/data/fetch-transactions.js';
import type { Transaction } from '../../core/types/domain.js';
import type { GetLargeTransactionsArgs } from '../../types.js';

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

describe('get-large-transactions tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('schema', () => {
    it('should have correct tool name and description', () => {
      expect(schema.name).toBe('get-large-transactions');
      expect(schema.description).toContain('minimum absolute amount');
    });

    it('should require accountId and minAmount', () => {
      expect(schema.inputSchema.required).toEqual(['accountId', 'minAmount']);
    });
  });

  describe('handler - success cases', () => {
    it('should return transactions at or above the minimum absolute amount', async () => {
      const small: Transaction = { ...baseTransaction, id: 'tx-2', amount: 5000 };
      const large: Transaction = { ...baseTransaction, id: 'tx-3', amount: -15000 };

      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue([small, large]);

      const args: GetLargeTransactionsArgs = {
        accountId: 'account-1',
        minAmount: 100,
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Transactions: 1/2');
      expect((result.content[0] as { text: string }).text).toContain('Min amount: $100.00');
    });

    it('should return an empty list when nothing matches', async () => {
      const small: Transaction = { ...baseTransaction, id: 'tx-4', amount: 5000 };
      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue([small]);

      const args: GetLargeTransactionsArgs = {
        accountId: 'account-1',
        minAmount: 100,
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Transactions: 0/1');
    });
  });

  describe('handler - failure cases', () => {
    it('should return error when minAmount is invalid', async () => {
      const args = {
        accountId: 'account-1',
        minAmount: -1,
      } as unknown as GetLargeTransactionsArgs;

      const result = await handler(args);

      expect(result.isError).toBe(true);
      expect((result.content[0] as { text: string }).text).toContain('minAmount');
    });
  });
});
