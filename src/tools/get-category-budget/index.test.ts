// ----------------------------
// GET CATEGORY BUDGET TOOL TESTS
// ----------------------------

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as actualApi from '../../actual-api.js';
import type { GetCategoryBudgetArgs } from '../../types.js';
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
          spent: 5000,
          balance: 5000,
          carryover: 0,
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

describe('get-category-budget tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('schema', () => {
    it('should have correct tool name and description', () => {
      expect(schema.name).toBe('get-category-budget');
      expect(schema.description).toContain('budgeted');
    });

    it('should require month', () => {
      expect(schema.inputSchema.required).toEqual(['month']);
    });
  });

  describe('handler - success cases', () => {
    it('should return expense categories by default', async () => {
      vi.mocked(actualApi.getBudgetMonth).mockResolvedValue(budgetMonth);

      const args: GetCategoryBudgetArgs = {
        month: '2024-01',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Expenses');
      expect((result.content[0] as { text: string }).text).toContain('Matching Categories: 1/1');
      expect((result.content[0] as { text: string }).text).toContain('Excluding income');
    });

    it('should filter by categoryId when provided', async () => {
      vi.mocked(actualApi.getBudgetMonth).mockResolvedValue(budgetMonth);

      const args: GetCategoryBudgetArgs = {
        month: '2024-01',
        categoryId: 'cat-food',
        includeIncome: true,
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Categories: 1/2');
      expect((result.content[0] as { text: string }).text).toContain('Food');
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
                budgeted: 10000,
                spent: 5000,
                balance: 5000,
                carryover: 1,
              },
            ],
          },
        ],
      });

      const result = await handler({ month: '2024-01' });

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('| Food | Expenses | Expense | $100.00 | $50.00 | $50.00 | On | N/A |');
      expect((result.content[0] as { text: string }).text).toContain('Carryover displayed as On/Off status');
    });
  });

  describe('handler - failure cases', () => {
    it('should return error when month is invalid', async () => {
      const args = { month: '202401' } as GetCategoryBudgetArgs;

      const result = await handler(args);

      expect(result.isError).toBe(true);
      expect((result.content[0] as { text: string }).text).toContain('YYYY-MM');
    });
  });
});
