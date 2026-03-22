// Parses and validates input arguments for get-unreconciled-transactions tool

import type { GetUnreconciledTransactionsArgs } from '../../types.js';
import type { UnreconciledTransactionsParsedInput } from './types.js';

export class GetUnreconciledTransactionsInputParser {
  parse(args: unknown): UnreconciledTransactionsParsedInput {
    if (!args || typeof args !== 'object') {
      throw new Error('Arguments must be an object');
    }

    const argsObj = args as Record<string, unknown>;
    const { accountId, startDate, endDate, limit } = argsObj;

    if (!accountId || typeof accountId !== 'string') {
      throw new Error('accountId is required and must be a string');
    }

    const parsed: GetUnreconciledTransactionsArgs = {
      accountId,
      startDate: typeof startDate === 'string' ? startDate : undefined,
      endDate: typeof endDate === 'string' ? endDate : undefined,
      limit: typeof limit === 'number' ? limit : undefined,
    };

    return parsed;
  }
}
