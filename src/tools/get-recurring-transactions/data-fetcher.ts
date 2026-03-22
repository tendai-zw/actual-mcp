// Fetches schedules and lookup data for get-recurring-transactions tool

import { getSchedules } from '../../actual-api.js';
import { fetchAllAccounts } from '../../core/data/fetch-accounts.js';
import { fetchAllPayees } from '../../core/data/fetch-payees.js';
import { GroupAggregator } from '../../core/aggregation/group-by.js';
import type { Account, Payee } from '../../core/types/domain.js';
import type { APIScheduleEntity } from '@actual-app/api/@types/loot-core/src/server/api-models.js';

const groupAggregator = new GroupAggregator();

export interface RecurringTransactionsData {
  schedules: APIScheduleEntity[];
  accountsById: Record<string, Account>;
  payeesById: Record<string, Payee>;
}

export class GetRecurringTransactionsDataFetcher {
  async fetchAll(): Promise<RecurringTransactionsData> {
    const [schedules, accounts, payees] = await Promise.all([getSchedules(), fetchAllAccounts(), fetchAllPayees()]);
    return {
      schedules,
      accountsById: groupAggregator.byId(accounts),
      payeesById: groupAggregator.byId(payees),
    };
  }
}
