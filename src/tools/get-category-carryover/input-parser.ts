// Parses and validates input arguments for get-category-carryover tool

import type { GetCategoryCarryoverArgs } from '../../types.js';
import type { CategoryCarryoverParsedInput } from './types.js';

export class GetCategoryCarryoverInputParser {
  parse(args: unknown): CategoryCarryoverParsedInput {
    if (!args || typeof args !== 'object') {
      throw new Error('Arguments must be an object');
    }

    const argsObj = args as Record<string, unknown>;
    const { month, minCarryover, groupId, includeZero } = argsObj;

    if (!month || typeof month !== 'string') {
      throw new Error('month is required and must be a string in YYYY-MM format');
    }
    if (!/^\d{4}-\d{2}$/.test(month)) {
      throw new Error('month must be in YYYY-MM format');
    }
    if (minCarryover !== undefined && typeof minCarryover !== 'number') {
      throw new Error('minCarryover must be a number');
    }
    if (typeof minCarryover === 'number' && minCarryover < 0) {
      throw new Error('minCarryover must be greater than or equal to 0');
    }
    if (groupId !== undefined && typeof groupId !== 'string') {
      throw new Error('groupId must be a string');
    }
    if (includeZero !== undefined && typeof includeZero !== 'boolean') {
      throw new Error('includeZero must be a boolean');
    }

    const parsed: GetCategoryCarryoverArgs = {
      month,
      minCarryover: typeof minCarryover === 'number' ? minCarryover : undefined,
      groupId: typeof groupId === 'string' ? groupId : undefined,
      includeZero: typeof includeZero === 'boolean' ? includeZero : undefined,
    };

    return {
      ...parsed,
      includeZero: parsed.includeZero ?? false,
    };
  }
}
