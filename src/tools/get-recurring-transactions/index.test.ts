// ----------------------------
// GET RECURRING TRANSACTIONS TOOL TESTS
// ----------------------------

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handler, schema } from './index.js';
import * as actualApi from '../../actual-api.js';
import * as accounts from '../../core/data/fetch-accounts.js';
import * as payees from '../../core/data/fetch-payees.js';
import type { GetRecurringTransactionsArgs } from '../../types.js';
import type { APIScheduleEntity } from '@actual-app/api/@types/loot-core/src/server/api-models.js';

vi.mock('../../actual-api.js', () => ({
  getSchedules: vi.fn(),
}));

vi.mock('../../core/data/fetch-accounts.js', () => ({
  fetchAllAccounts: vi.fn(),
}));

vi.mock('../../core/data/fetch-payees.js', () => ({
  fetchAllPayees: vi.fn(),
}));

const baseSchedule: APIScheduleEntity = {
  id: 'sched-1',
  name: 'Rent',
  posts_transaction: true,
  next_date: '2024-02-01',
  completed: false,
  account: 'account-1',
  payee: 'payee-1',
  amount: 120000,
  amountOp: 'is',
  date: '2024-01-01',
};

describe('get-recurring-transactions tool', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('schema', () => {
    it('should have correct tool name and description', () => {
      expect(schema.name).toBe('get-recurring-transactions');
      expect(schema.description).toContain('recurring');
    });
  });

  describe('handler - success cases', () => {
    it('should return schedules filtered by account and completion', async () => {
      const completedSchedule: APIScheduleEntity = { ...baseSchedule, id: 'sched-2', completed: true };
      vi.mocked(actualApi.getSchedules).mockResolvedValue([baseSchedule, completedSchedule]);
      vi.mocked(accounts.fetchAllAccounts).mockResolvedValue([{ id: 'account-1', name: 'Checking' }]);
      vi.mocked(payees.fetchAllPayees).mockResolvedValue([{ id: 'payee-1', name: 'Landlord' }]);

      const args: GetRecurringTransactionsArgs = {
        accountId: 'account-1',
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Schedules: 1/2');
      expect((result.content[0] as { text: string }).text).toContain('Checking');
      expect((result.content[0] as { text: string }).text).toContain('Landlord');
    });

    it('should filter by next date range when provided', async () => {
      const laterSchedule: APIScheduleEntity = { ...baseSchedule, id: 'sched-3', next_date: '2024-05-01' };
      vi.mocked(actualApi.getSchedules).mockResolvedValue([baseSchedule, laterSchedule]);
      vi.mocked(accounts.fetchAllAccounts).mockResolvedValue([{ id: 'account-1', name: 'Checking' }]);
      vi.mocked(payees.fetchAllPayees).mockResolvedValue([{ id: 'payee-1', name: 'Landlord' }]);

      const args: GetRecurringTransactionsArgs = {
        startDate: '2024-01-01',
        endDate: '2024-03-01',
        includeCompleted: true,
      };

      const result = await handler(args);

      expect(result.isError).toBeUndefined();
      expect((result.content[0] as { text: string }).text).toContain('Matching Schedules: 1/2');
    });
  });

  describe('handler - failure cases', () => {
    it('should return error when accountId is invalid', async () => {
      const args = { accountId: 123 } as unknown as GetRecurringTransactionsArgs;

      const result = await handler(args);

      expect(result.isError).toBe(true);
      expect((result.content[0] as { text: string }).text).toContain('accountId');
    });
  });
});
