// ----------------------------
// GET TRANSFERS TOOL TESTS
// ----------------------------

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as transactions from '../../core/data/fetch-transactions.js';
import type { Transaction } from '../../core/types/domain.js';
import type { GetTransfersArgs } from '../../types.js';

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

describe('get-transfers tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('schema', () => {
    it('should have correct tool name and description', () => {
      expect(schema.name).toBe('get-transfers');
      expect(schema.description).toContain('transfer');
    });

    it('should require accountId', () => {
      expect(schema.inputSchema.required).toEqual(['accountId']);
    });
  });

  describe('handler - success cases', () => {
    it('should return only transfers', async () => {
      const nonTransfer: Transaction = { ...baseTransaction, id: 'tx-2' };
      const transfer: Transaction = { ...baseTransaction, id: 'tx-3', transfer_id: 'tx-4' };
      const emptyTransfer: Transaction = { ...baseTransaction, id: 'tx-5', transfer_id: '' };

      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue([
        nonTransfer,
        transfer,
        emptyTransfer,
      ]);

      const args: GetTransfersArgs = {
        accountId: 'account-1',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Transactions: 1/3');
      expect((result.content[0] as { text: string }).text).toContain('Account: account-1');
    });

    it('should return an empty list when no transfers are found', async () => {
      const nonTransfer: Transaction = { ...baseTransaction, id: 'tx-6' };
      vi.mocked(transactions.fetchTransactionsForAccount).mockResolvedValue([nonTransfer]);

      const args: GetTransfersArgs = {
        accountId: 'account-1',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Transactions: 0/1');
    });
  });

  describe('handler - failure cases', () => {
    it('should return error when accountId is missing', async () => {
      const args = {} as GetTransfersArgs;

      const result = await handler(args);

      expect(result.isError).toBe(true);
      expect((result.content[0] as { text: string }).text).toContain('accountId');
    });
  });
});
