import { beforeEach, describe, expect, it, vi } from 'vitest';
import { handler, schema } from './index.js';

vi.mock('../../actual-api.js', () => ({
  getTransactionById: vi.fn(),
  createTransaction: vi.fn(),
  deleteTransaction: vi.fn(),
}));

import { createTransaction, deleteTransaction, getTransactionById } from '../../actual-api.js';

describe('replace-with-split tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('has expected schema metadata', () => {
    expect(schema.name).toBe('replace-with-split');
    expect(schema.description).toContain('Replace an existing transaction');
    expect(schema.inputSchema).toBeDefined();
  });

  it('replaces source transaction with split transaction', async () => {
    vi.mocked(getTransactionById).mockResolvedValue({
      id: 'tx-1',
      account: 'acc-1',
      date: '2026-02-05',
      amount: -1621,
      payee: 'payee-1',
      imported_payee: 'REWE',
      notes: 'original',
      cleared: true,
    } as any);
    vi.mocked(createTransaction).mockResolvedValue('tx-2');
    vi.mocked(deleteTransaction).mockResolvedValue(['tx-1'] as any);

    const result = await handler({
      sourceTransactionId: 'tx-1',
      enforceAmountMatch: true,
      subtransactions: [
        { amount: -1000, category: 'cat-1' },
        { amount: -621, category: 'cat-2' },
      ],
    });

    expect(createTransaction).toHaveBeenCalledWith(
      'acc-1',
      expect.objectContaining({
        date: '2026-02-05',
        amount: -1621,
        payee: 'payee-1',
        subtransactions: [
          { amount: -1000, category: 'cat-1' },
          { amount: -621, category: 'cat-2' },
        ],
      })
    );
    expect(deleteTransaction).toHaveBeenCalledWith('tx-1');
    expect(result.isError).toBeUndefined();
    expect((result.content[0] as { text: string }).text).toContain('"replacementTransactionId":"tx-2"');
  });

  it('returns error when source transaction does not exist', async () => {
    vi.mocked(getTransactionById).mockResolvedValue(null);

    const result = await handler({
      sourceTransactionId: 'missing',
      enforceAmountMatch: true,
      subtransactions: [{ amount: -100 }],
    });

    expect(result.isError).toBe(true);
    expect((result.content[0] as { text: string }).text).toContain('Source transaction not found');
    expect(createTransaction).not.toHaveBeenCalled();
  });

  it('returns error when split total mismatches source amount', async () => {
    vi.mocked(getTransactionById).mockResolvedValue({
      id: 'tx-1',
      account: 'acc-1',
      date: '2026-02-05',
      amount: -500,
    } as any);

    const result = await handler({
      sourceTransactionId: 'tx-1',
      enforceAmountMatch: true,
      subtransactions: [{ amount: -400 }],
    });

    expect(result.isError).toBe(true);
    expect((result.content[0] as { text: string }).text).toContain('Split total mismatch');
    expect(createTransaction).not.toHaveBeenCalled();
  });

  it('rolls back replacement when source delete fails', async () => {
    vi.mocked(getTransactionById).mockResolvedValue({
      id: 'tx-1',
      account: 'acc-1',
      date: '2026-02-05',
      amount: -100,
    } as any);
    vi.mocked(createTransaction).mockResolvedValue('tx-2');
    vi.mocked(deleteTransaction)
      .mockRejectedValueOnce(new Error('delete source failed'))
      .mockResolvedValueOnce(['tx-2'] as any);

    const result = await handler({
      sourceTransactionId: 'tx-1',
      enforceAmountMatch: true,
      subtransactions: [{ amount: -100 }],
    });

    expect(deleteTransaction).toHaveBeenNthCalledWith(1, 'tx-1');
    expect(deleteTransaction).toHaveBeenNthCalledWith(2, 'tx-2');
    expect(result.isError).toBe(true);
    expect((result.content[0] as { text: string }).text).toContain('failed to delete source');
  });
});
