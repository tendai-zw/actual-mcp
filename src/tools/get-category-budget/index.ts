// Orchestrator for get-category-budget tool

import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { success, errorFromCatch } from '../../utils/response.js';
import { formatAmount } from '../../utils.js';
import { GetCategoryBudgetInputParser } from './input-parser.js';
import { GetCategoryBudgetDataFetcher } from './data-fetcher.js';
import { GetCategoryBudgetReportGenerator } from './report-generator.js';
import { GetCategoryBudgetArgsSchema, type GetCategoryBudgetArgs, type ToolInput } from '../../types.js';
import type { CategoryBudgetReportRow } from './types.js';

interface BudgetCategoryGroup {
  id: string;
  name: string;
  is_income?: boolean;
  categories?: BudgetCategory[];
}

interface BudgetCategory {
  id: string;
  name: string;
  budgeted?: number;
  spent?: number;
  balance?: number;
  carryover?: number;
  received?: number;
}

interface BudgetCategoryRowInternal extends CategoryBudgetReportRow {
  id: string;
  groupId: string;
}

function isCarryoverFlagMode(groups: BudgetCategoryGroup[]): boolean {
  const carryoverValues = groups.flatMap((group) =>
    (Array.isArray(group.categories) ? group.categories : [])
      .map((category) => category.carryover)
      .filter((value): value is number => typeof value === 'number')
  );

  return carryoverValues.length > 0 && carryoverValues.every((value) => value === 0 || value === 1);
}

function formatOptionalAmount(amount?: number): string {
  if (amount === undefined) {
    return 'N/A';
  }
  return formatAmount(amount);
}

function formatCarryover(value: number | undefined, carryoverIsFlag: boolean): string {
  if (value === undefined) {
    return 'N/A';
  }

  if (carryoverIsFlag) {
    return value === 1 ? 'On' : 'Off';
  }

  return formatAmount(value);
}

export const schema = {
  name: 'get-category-budget',
  description: 'Get budgeted, spent, and balance amounts for categories in a given month',
  inputSchema: toJSONSchema(GetCategoryBudgetArgsSchema) as ToolInput,
};

export async function handler(args: GetCategoryBudgetArgs): Promise<CallToolResult> {
  try {
    const input = new GetCategoryBudgetInputParser().parse(args);
    const { month, categoryId, groupId, includeIncome } = input;

    const budgetMonth = await new GetCategoryBudgetDataFetcher().fetch(month);
    const groups = budgetMonth.categoryGroups as unknown as BudgetCategoryGroup[];
    const normalizedGroups = groups.filter((group) => typeof group.id === 'string' && typeof group.name === 'string');
    const carryoverIsFlag = isCarryoverFlagMode(normalizedGroups);

    let rows: BudgetCategoryRowInternal[] = normalizedGroups.flatMap((group) => {
      if (!includeIncome && group.is_income) {
        return [];
      }
      const categories = Array.isArray(group.categories) ? group.categories : [];
      return categories
        .filter((category) => typeof category.id === 'string' && typeof category.name === 'string')
        .map((category) => ({
          category: category.name,
          group: group.name,
          type: group.is_income ? 'Income' : 'Expense',
          budgeted: formatOptionalAmount(category.budgeted),
          spent: formatOptionalAmount(category.spent),
          balance: formatOptionalAmount(category.balance),
          carryover: formatCarryover(category.carryover, carryoverIsFlag),
          received: formatOptionalAmount(category.received),
          id: category.id,
          groupId: group.id,
        }));
    });

    const totalCount = rows.length;
    if (categoryId) {
      rows = rows.filter((row) => row.id === categoryId);
    }
    if (groupId) {
      rows = rows.filter((row) => row.groupId === groupId);
    }

    const mappedRows = rows.map(({ id: _id, groupId: _groupId, ...row }) => row);

    const filterDescription = [
      `Month: ${month}`,
      includeIncome ? 'Including income' : 'Excluding income',
      categoryId ? `Category ID: ${categoryId}` : null,
      groupId ? `Group ID: ${groupId}` : null,
      carryoverIsFlag ? 'Carryover displayed as On/Off status' : null,
    ]
      .filter(Boolean)
      .join(', ');

    const markdown = new GetCategoryBudgetReportGenerator().generate(
      mappedRows,
      filterDescription,
      mappedRows.length,
      totalCount
    );
    return success(markdown);
  } catch (err) {
    return errorFromCatch(err);
  }
}
