// Parses and validates input arguments for get-large-transactions tool

import type { GetLargeTransactionsArgs } from '../../types.js';
import type { LargeTransactionsParsedInput } from './types.js';

export class GetLargeTransactionsInputParser {
  parse(args: unknown): LargeTransactionsParsedInput {
    if (!args || typeof args !== 'object') {
      throw new Error('Arguments must be an object');
    }

    const argsObj = args as Record<string, unknown>;
    const { accountId, minAmount, startDate, endDate, limit } = argsObj;

    if (!accountId || typeof accountId !== 'string') {
      throw new Error('accountId is required and must be a string');
    }
    if (typeof minAmount !== 'number') {
      throw new Error('minAmount is required and must be a number');
    }
    if (minAmount < 0) {
      throw new Error('minAmount must be greater than or equal to 0');
    }

    const parsed: GetLargeTransactionsArgs = {
      accountId,
      minAmount,
      startDate: typeof startDate === 'string' ? startDate : undefined,
      endDate: typeof endDate === 'string' ? endDate : undefined,
      limit: typeof limit === 'number' ? limit : undefined,
    };

    return parsed;
  }
}
