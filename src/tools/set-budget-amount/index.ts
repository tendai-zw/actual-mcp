import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { success, errorFromCatch } from '../../utils/response.js';
import { setBudgetAmount } from '../../actual-api.js';

export const schema = {
  name: 'set-budget-amount',
  description: 'Set the budgeted amount for a category in a given month.',
  inputSchema: {
    type: 'object',
    properties: {
      month: {
        type: 'string',
        description: 'Target month in YYYY-MM format.',
      },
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
    required: ['month', 'categoryId', 'amount'],
  },
};

export async function handler(args: Record<string, unknown>): Promise<CallToolResult> {
  try {
    const { month, categoryId, amount } = args;

    if (!month || typeof month !== 'string' || !/^\d{4}-\d{2}$/.test(month)) {
      throw new Error('month is required and must be in YYYY-MM format');
    }

    if (!categoryId || typeof categoryId !== 'string') {
      throw new Error('categoryId is required and must be a string');
    }

    if (typeof amount !== 'number' || Number.isNaN(amount)) {
      throw new Error('amount is required and must be a number in cents');
    }

    await setBudgetAmount(month, categoryId, amount);
    return success(`Successfully set budget amount for ${categoryId} in ${month} to ${amount}`);
  } catch (error) {
    return errorFromCatch(error);
  }
}
