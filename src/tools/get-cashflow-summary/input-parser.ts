// Parses and validates input arguments for get-cashflow-summary tool

import type { GetCashflowSummaryArgs } from '../../types.js';
import type { CashflowSummaryParsedInput } from './types.js';

export class GetCashflowSummaryInputParser {
  parse(args: unknown): CashflowSummaryParsedInput {
    if (!args || typeof args !== 'object') {
      throw new Error('Arguments must be an object');
    }

    const argsObj = args as Record<string, unknown>;
    const { accountId, startDate, endDate } = argsObj;

    if (accountId !== undefined && typeof accountId !== 'string') {
      throw new Error('accountId must be a string');
    }

    const parsed: GetCashflowSummaryArgs = {
      accountId: typeof accountId === 'string' ? accountId : undefined,
      startDate: typeof startDate === 'string' ? startDate : undefined,
      endDate: typeof endDate === 'string' ? endDate : undefined,
    };

    return parsed;
  }
}
