import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { success, errorFromCatch } from '../../utils/response.js';
import { setBudgetCarryover } from '../../actual-api.js';

export const schema = {
  name: 'set-budget-carryover',
  description: 'Set whether a category carries over remaining balance in a given month.',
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
      flag: {
        type: 'boolean',
        description: 'True to enable carryover, false to disable it.',
      },
    },
    required: ['month', 'categoryId', 'flag'],
  },
};

export async function handler(args: Record<string, unknown>): Promise<CallToolResult> {
  try {
    const { month, categoryId, flag } = args;

    if (!month || typeof month !== 'string' || !/^\d{4}-\d{2}$/.test(month)) {
      throw new Error('month is required and must be in YYYY-MM format');
    }

    if (!categoryId || typeof categoryId !== 'string') {
      throw new Error('categoryId is required and must be a string');
    }

    if (typeof flag !== 'boolean') {
      throw new Error('flag is required and must be a boolean');
    }

    await setBudgetCarryover(month, categoryId, flag);
    return success(`Successfully set carryover for ${categoryId} in ${month} to ${flag}`);
  } catch (error) {
    return errorFromCatch(error);
  }
}
