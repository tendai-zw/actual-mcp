import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { successWithJson, errorFromCatch } from '../../utils/response.js';
import { setBudgetAmount } from '../../actual-api.js';

interface BudgetUpdate {
  categoryId: string;
  amount: number;
}

export const schema = {
  name: 'set-budget-amounts',
  description: 'Set budgeted amounts for multiple categories in a given month, applied sequentially.',
  inputSchema: {
    type: 'object',
    properties: {
      month: {
        type: 'string',
        description: 'Target month in YYYY-MM format.',
      },
      budgets: {
        type: 'array',
        description: 'List of category budget updates to apply sequentially.',
        items: {
          type: 'object',
          properties: {
            categoryId: {
              type: 'string',
              description: 'Category ID in UUID format.',
            },
            amount: {
              type: 'number',
              description:
                'Budget amount in cents. Example: 12030 means 120.30 in the budget currency.',
            },
          },
          required: ['categoryId', 'amount'],
        },
      },
    },
    required: ['month', 'budgets'],
  },
};

function validateBudgetUpdate(value: unknown, index: number): BudgetUpdate {
  if (!value || typeof value !== 'object') {
    throw new Error(`budgets[${index}] must be an object`);
  }

  const { categoryId, amount } = value as Record<string, unknown>;

  if (!categoryId || typeof categoryId !== 'string') {
    throw new Error(`budgets[${index}].categoryId is required and must be a string`);
  }

  if (typeof amount !== 'number' || Number.isNaN(amount)) {
    throw new Error(`budgets[${index}].amount is required and must be a number in cents`);
  }

  return { categoryId, amount };
}

export async function handler(args: Record<string, unknown>): Promise<CallToolResult> {
  try {
    const { month, budgets } = args;

    if (!month || typeof month !== 'string' || !/^\d{4}-\d{2}$/.test(month)) {
      throw new Error('month is required and must be in YYYY-MM format');
    }

    if (!Array.isArray(budgets) || budgets.length === 0) {
      throw new Error('budgets is required and must be a non-empty array');
    }

    const validatedBudgets = budgets.map(validateBudgetUpdate);
    const applied: BudgetUpdate[] = [];

    for (const update of validatedBudgets) {
      await setBudgetAmount(month, update.categoryId, update.amount);
      applied.push(update);
    }

    return successWithJson({
      message: `Successfully applied ${applied.length} budget updates for ${month}`,
      month,
      applied,
    });
  } catch (error) {
    return errorFromCatch(error);
  }
}
