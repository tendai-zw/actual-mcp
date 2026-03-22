// Parses and validates input arguments for get-category-budget tool

import type { GetCategoryBudgetArgs } from '../../types.js';
import type { CategoryBudgetParsedInput } from './types.js';

export class GetCategoryBudgetInputParser {
  parse(args: unknown): CategoryBudgetParsedInput {
    if (!args || typeof args !== 'object') {
      throw new Error('Arguments must be an object');
    }

    const argsObj = args as Record<string, unknown>;
    const { month, categoryId, groupId, includeIncome } = argsObj;

    if (!month || typeof month !== 'string') {
      throw new Error('month is required and must be a string in YYYY-MM format');
    }
    if (!/^\d{4}-\d{2}$/.test(month)) {
      throw new Error('month must be in YYYY-MM format');
    }
    if (categoryId !== undefined && typeof categoryId !== 'string') {
      throw new Error('categoryId must be a string');
    }
    if (groupId !== undefined && typeof groupId !== 'string') {
      throw new Error('groupId must be a string');
    }
    if (includeIncome !== undefined && typeof includeIncome !== 'boolean') {
      throw new Error('includeIncome must be a boolean');
    }

    const parsed: GetCategoryBudgetArgs = {
      month,
      categoryId: typeof categoryId === 'string' ? categoryId : undefined,
      groupId: typeof groupId === 'string' ? groupId : undefined,
      includeIncome: typeof includeIncome === 'boolean' ? includeIncome : undefined,
    };

    return {
      ...parsed,
      includeIncome: parsed.includeIncome ?? false,
    };
  }
}
