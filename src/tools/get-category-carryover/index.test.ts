// ----------------------------
// GET CATEGORY CARRYOVER TOOL TESTS
// ----------------------------

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as actualApi from '../../actual-api.js';
import type { GetCategoryCarryoverArgs } from '../../types.js';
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
          carryover: 5000,
          budgeted: 10000,
          spent: 5000,
          balance: 5000,
        },
        {
          id: 'cat-fun',
          name: 'Fun',
          carryover: 0,
          budgeted: 5000,
          spent: 5000,
          balance: 0,
        },
      ],
    },
  ],
};

describe('get-category-carryover tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('schema', () => {
    it('should have correct tool name and description', () => {
      expect(schema.name).toBe('get-category-carryover');
      expect(schema.description).toContain('carryover');
    });

    it('should require month', () => {
      expect(schema.inputSchema.required).toEqual(['month']);
    });
  });

  describe('handler - success cases', () => {
    it('should return non-zero carryover categories by default', async () => {
      vi.mocked(actualApi.getBudgetMonth).mockResolvedValue(budgetMonth);

      const args: GetCategoryCarryoverArgs = {
        month: '2024-01',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Categories: 1/2');
      expect((result.content[0] as { text: string }).text).toContain('Food');
      expect((result.content[0] as { text: string }).text).not.toContain('Fun');
    });

    it('should include zero carryover when requested', async () => {
      vi.mocked(actualApi.getBudgetMonth).mockResolvedValue(budgetMonth);

      const args: GetCategoryCarryoverArgs = {
        month: '2024-01',
        includeZero: true,
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Categories: 2/2');
    });

    it('should render carryover as On/Off when API exposes carryover flags', async () => {
      vi.mocked(actualApi.getBudgetMonth).mockResolvedValue({
        ...budgetMonth,
        categoryGroups: [
          {
            id: 'group-expense',
            name: 'Expenses',
            is_income: false,
            categories: [
              {
                id: 'cat-food',
                name: 'Food',
                carryover: 1,
                budgeted: 10000,
                spent: 5000,
                balance: 5000,
              },
              {
                id: 'cat-fun',
                name: 'Fun',
                carryover: 0,
                budgeted: 5000,
                spent: 5000,
                balance: 0,
              },
            ],
          },
        ],
      });

      const result = await handler({ month: '2024-01' });

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Categories: 1/2');
      expect((result.content[0] as { text: string }).text).toContain('| Food | Expenses | On | $100.00 | $50.00 | $50.00 |');
      expect((result.content[0] as { text: string }).text).toContain('Carryover interpreted as On/Off status');
      expect((result.content[0] as { text: string }).text).not.toContain('| Fun | Expenses | Off |');
    });
  });

  describe('handler - failure cases', () => {
    it('should return error when month is invalid', async () => {
      const args = { month: '202401' } as GetCategoryCarryoverArgs;

      const result = await handler(args);

      expect(result.isError).toBe(true);
      expect((result.content[0] as { text: string }).text).toContain('YYYY-MM');
    });
  });
});
