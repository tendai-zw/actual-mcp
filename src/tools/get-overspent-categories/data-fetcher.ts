// Fetches budget month data for get-overspent-categories tool

import { getBudgetMonth, type BudgetMonthResponse } from '../../actual-api.js';

export class GetOverspentCategoriesDataFetcher {
  async fetch(month: string): Promise<BudgetMonthResponse> {
    return await getBudgetMonth(month);
  }
}
