// Parses and validates input arguments for get-overspent-categories tool

import type { GetOverspentCategoriesArgs } from '../../types.js';
import type { OverspentCategoriesParsedInput } from './types.js';

export class GetOverspentCategoriesInputParser {
  parse(args: unknown): OverspentCategoriesParsedInput {
    if (!args || typeof args !== 'object') {
      throw new Error('Arguments must be an object');
    }

    const argsObj = args as Record<string, unknown>;
    const { month, minOverspent, groupId } = argsObj;

    if (!month || typeof month !== 'string') {
      throw new Error('month is required and must be a string in YYYY-MM format');
    }
    if (!/^\d{4}-\d{2}$/.test(month)) {
      throw new Error('month must be in YYYY-MM format');
    }
    if (minOverspent !== undefined && typeof minOverspent !== 'number') {
      throw new Error('minOverspent must be a number');
    }
    if (typeof minOverspent === 'number' && minOverspent < 0) {
      throw new Error('minOverspent must be greater than or equal to 0');
    }
    if (groupId !== undefined && typeof groupId !== 'string') {
      throw new Error('groupId must be a string');
    }

    const parsed: GetOverspentCategoriesArgs = {
      month,
      minOverspent: typeof minOverspent === 'number' ? minOverspent : undefined,
      groupId: typeof groupId === 'string' ? groupId : undefined,
    };

    return parsed;
  }
}
