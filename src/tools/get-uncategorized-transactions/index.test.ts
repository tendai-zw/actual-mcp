// ----------------------------
// GET UNCATEGORIZED TRANSACTIONS TOOL TESTS
// ----------------------------

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as transactions from '../../core/data/fetch-transactions.js';
import type { Transaction } from '../../core/types/domain.js';
import type { GetUncategorizedTransactionsArgs } from '../../types.js';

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

describe('get-uncategorized-transactions tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('schema', () => {
    it('should have correct tool name and description', () => {
      expect(schema.name).toBe('get-uncategorized-transactions');
      expect(schema.description).toContain('uncategorized transactions');
    });

    it('should require accountId', () => {
      expect(schema.inputSchema.required).toEqual(['accountId']);
    });
  });

  describe('handler - success cases', () => {
    it('should return only uncategorized transactions', async () => {
      const categorized: Transaction = { ...baseTransaction, id: 'tx-2', category: 'cat-1' };
      const uncategorized: Transaction = { ...baseTransaction, id: 'tx-3' };
      const emptyCategory: Transaction = { ...baseTransaction, id: 'tx-4', category: '' };

      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue([
        categorized,
        uncategorized,
        emptyCategory,
      ]);

      const args: GetUncategorizedTransactionsArgs = {
        accountId: 'account-1',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Transactions: 2/3');
      expect((result.content[0] as { text: string }).text).toContain('(Uncategorized)');
      expect((result.content[0] as { text: string }).text).toContain('Account: account-1');
    });

    it('should return an empty list when no uncategorized transactions are found', async () => {
      const categorized: Transaction = { ...baseTransaction, id: 'tx-5', category: 'cat-2' };
      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue([categorized]);

      const args: GetUncategorizedTransactionsArgs = {
        accountId: 'account-1',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Transactions: 0/1');
    });

    it('should exclude linked transfers, split rows, and system rows from uncategorized results', async () => {
      const plainUncategorized: Transaction = { ...baseTransaction, id: 'tx-plain' };
      const linkedTransfer: Transaction = { ...baseTransaction, id: 'tx-transfer', transfer_id: 'tx-other' };
      const splitParent: Transaction = { ...baseTransaction, id: 'tx-parent', is_parent: true };
      const splitChild: Transaction = { ...baseTransaction, id: 'tx-child', is_child: true, parent_id: 'tx-parent' };
      const startingBalance: Transaction = { ...baseTransaction, id: 'tx-start', starting_balance_flag: true };
      const tombstoned: Transaction = { ...baseTransaction, id: 'tx-tombstone', tombstone: true };

      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue([
        plainUncategorized,
        linkedTransfer,
        splitParent,
        splitChild,
        startingBalance,
        tombstoned,
      ]);

      const args: GetUncategorizedTransactionsArgs = {
        accountId: 'account-1',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Transactions: 1/6');
      expect((result.content[0] as { text: string }).text).toContain('tx-plain');
      expect((result.content[0] as { text: string }).text).not.toContain('tx-transfer');
      expect((result.content[0] as { text: string }).text).not.toContain('tx-parent');
      expect((result.content[0] as { text: string }).text).not.toContain('tx-child');
      expect((result.content[0] as { text: string }).text).not.toContain('tx-start');
      expect((result.content[0] as { text: string }).text).not.toContain('tx-tombstone');
    });
  });

  describe('handler - failure cases', () => {
    it('should return error when accountId is missing', async () => {
      const args = {} as GetUncategorizedTransactionsArgs;

      const result = await handler(args);

      expect(result.isError).toBe(true);
      expect((result.content[0] as { text: string }).text).toContain('accountId');
    });
  });
});
