// Parses and validates input arguments for get-uncategorized-transactions tool

import type { GetUncategorizedTransactionsArgs } from '../../types.js';
import type { UncategorizedTransactionsParsedInput } from './types.js';

export class GetUncategorizedTransactionsInputParser {
  parse(args: unknown): UncategorizedTransactionsParsedInput {
    if (!args || typeof args !== 'object') {
      throw new Error('Arguments must be an object');
    }

    const argsObj = args as Record<string, unknown>;
    const { accountId, startDate, endDate, limit } = argsObj;

    if (!accountId || typeof accountId !== 'string') {
      throw new Error('accountId is required and must be a string');
    }

    const parsed: GetUncategorizedTransactionsArgs = {
      accountId,
      startDate: typeof startDate === 'string' ? startDate : undefined,
      endDate: typeof endDate === 'string' ? endDate : undefined,
      limit: typeof limit === 'number' ? limit : undefined,
    };

    return parsed;
  }
}
