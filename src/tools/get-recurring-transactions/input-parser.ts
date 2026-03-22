// Parses and validates input arguments for get-recurring-transactions tool

import type { GetRecurringTransactionsArgs } from '../../types.js';
import type { RecurringTransactionsParsedInput } from './types.js';

export class GetRecurringTransactionsInputParser {
  parse(args: unknown): RecurringTransactionsParsedInput {
    if (!args || typeof args !== 'object') {
      throw new Error('Arguments must be an object');
    }

    const argsObj = args as Record<string, unknown>;
    const { accountId, startDate, endDate, includeCompleted, limit } = argsObj;

    if (accountId !== undefined && typeof accountId !== 'string') {
      throw new Error('accountId must be a string');
    }
    if (includeCompleted !== undefined && typeof includeCompleted !== 'boolean') {
      throw new Error('includeCompleted must be a boolean');
    }

    const parsed: GetRecurringTransactionsArgs = {
      accountId: typeof accountId === 'string' ? accountId : undefined,
      startDate: typeof startDate === 'string' ? startDate : undefined,
      endDate: typeof endDate === 'string' ? endDate : undefined,
      includeCompleted: typeof includeCompleted === 'boolean' ? includeCompleted : undefined,
      limit: typeof limit === 'number' ? limit : undefined,
    };

    return {
      ...parsed,
      includeCompleted: parsed.includeCompleted ?? false,
    };
  }
}
