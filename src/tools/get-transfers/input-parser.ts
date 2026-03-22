// Parses and validates input arguments for get-transfers tool

import type { GetTransfersArgs } from '../../types.js';
import type { TransfersParsedInput } from './types.js';

export class GetTransfersInputParser {
  parse(args: unknown): TransfersParsedInput {
    if (!args || typeof args !== 'object') {
      throw new Error('Arguments must be an object');
    }

    const argsObj = args as Record<string, unknown>;
    const { accountId, startDate, endDate, limit } = argsObj;

    if (!accountId || typeof accountId !== 'string') {
      throw new Error('accountId is required and must be a string');
    }

    const parsed: GetTransfersArgs = {
      accountId,
      startDate: typeof startDate === 'string' ? startDate : undefined,
      endDate: typeof endDate === 'string' ? endDate : undefined,
      limit: typeof limit === 'number' ? limit : undefined,
    };

    return parsed;
  }
}
