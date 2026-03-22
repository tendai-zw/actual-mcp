import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as actualApi from '../../actual-api.js';

vi.mock('../../actual-api.js', () => ({
  setBudgetAmount: vi.fn(),
}));

describe('set-budget-amounts tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should expose the expected schema', () => {
    expect(schema.name).toBe('set-budget-amounts');
    expect(schema.inputSchema.required).toEqual(['month', 'budgets']);
  });

  it('should apply budget updates sequentially', async () => {
    const calls: string[] = [];
    vi.mocked(actualApi.setBudgetAmount).mockImplementation(async (_month, categoryId) => {
      calls.push(categoryId);
      return undefined;
    });

    const result = await handler({
      month: '2026-03',
      budgets: [
        { categoryId: 'cat-1', amount: 1000 },
        { categoryId: 'cat-2', amount: 2000 },
      ],
    });

    expect(result.isError).toBeUndefined();
    expect(actualApi.setBudgetAmount).toHaveBeenNthCalledWith(1, '2026-03', 'cat-1', 1000);
    expect(actualApi.setBudgetAmount).toHaveBeenNthCalledWith(2, '2026-03', 'cat-2', 2000);
    expect(calls).toEqual(['cat-1', 'cat-2']);
    expect((result.content[0] as { text: string }).text).toContain('Successfully applied 2 budget updates');
  });

  it('should reject an empty budgets array', async () => {
    const result = await handler({
      month: '2026-03',
      budgets: [],
    });

    expect(result.isError).toBe(true);
    expect((result.content[0] as { text: string }).text).toContain('non-empty array');
  });
});
