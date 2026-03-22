// ----------------------------
// GET OVERSPENT CATEGORIES TOOL TESTS
// ----------------------------

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as actualApi from '../../actual-api.js';
import type { GetOverspentCategoriesArgs } from '../../types.js';
import type { BudgetMonthResponse } from '../../actual-api.js';

vi.mock('../../actual-api.js', () => ({
  getBudgetMonth: vi.fn(),
}));

const budgetMonth: BudgetMonthResponse = {
  month: '2024-01',
  incomeAvailable: 0,
  lastMonthOverspent: 0,
  forNextMonth: 0,
  totalBudgeted: 0,
  toBudget: 0,
  fromLastMonth: 0,
  totalIncome: 0,
  totalSpent: 0,
  totalBalance: 0,
  categoryGroups: [
    {
      id: 'group-expense',
      name: 'Expenses',
      is_income: false,
      categories: [
        {
          id: 'cat-food',
          name: 'Food',
          budgeted: 10000,
          spent: 15000,
          balance: -5000,
        },
        {
          id: 'cat-fun',
          name: 'Fun',
          budgeted: 5000,
          spent: 7000,
          balance: -2000,
        },
      ],
    },
    {
      id: 'group-income',
      name: 'Income',
      is_income: true,
      categories: [
        {
          id: 'cat-salary',
          name: 'Salary',
          received: 200000,
        },
      ],
    },
  ],
};

describe('get-overspent-categories tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('schema', () => {
    it('should have correct tool name and description', () => {
      expect(schema.name).toBe('get-overspent-categories');
      expect(schema.description).toContain('negative balances');
    });

    it('should require month', () => {
      expect(schema.inputSchema.required).toEqual(['month']);
    });
  });

  describe('handler - success cases', () => {
    it('should return overspent expense categories', async () => {
      vi.mocked(actualApi.getBudgetMonth).mockResolvedValue(budgetMonth);

      const args: GetOverspentCategoriesArgs = {
        month: '2024-01',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Categories: 2/2');
      expect((result.content[0] as { text: string }).text).toContain('Food');
      expect((result.content[0] as { text: string }).text).toContain('Fun');
    });

    it('should filter by minOverspent when provided', async () => {
      vi.mocked(actualApi.getBudgetMonth).mockResolvedValue(budgetMonth);

      const args: GetOverspentCategoriesArgs = {
        month: '2024-01',
        minOverspent: 30,
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Categories: 1/2');
      expect((result.content[0] as { text: string }).text).toContain('Food');
      expect((result.content[0] as { text: string }).text).not.toContain('Fun');
    });
  });

  describe('handler - failure cases', () => {
    it('should return error when month is invalid', async () => {
      const args = { month: '202401' } as GetOverspentCategoriesArgs;

      const result = await handler(args);

      expect(result.isError).toBe(true);
      expect((result.content[0] as { text: string }).text).toContain('YYYY-MM');
    });
  });
});
