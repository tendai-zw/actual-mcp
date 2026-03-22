// Fetches budget month data for get-category-carryover tool

import { getBudgetMonth, type BudgetMonthResponse } from '../../actual-api.js';

export class GetCategoryCarryoverDataFetcher {
  async fetch(month: string): Promise<BudgetMonthResponse> {
    return await getBudgetMonth(month);
  }
}
