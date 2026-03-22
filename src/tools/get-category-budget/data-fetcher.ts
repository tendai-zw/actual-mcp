// Fetches budget month data for get-category-budget tool

import { getBudgetMonth, type BudgetMonthResponse } from '../../actual-api.js';

export class GetCategoryBudgetDataFetcher {
  async fetch(month: string): Promise<BudgetMonthResponse> {
    return await getBudgetMonth(month);
  }
}
