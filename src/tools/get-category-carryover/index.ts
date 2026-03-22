// Orchestrator for get-category-carryover tool

import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { success, errorFromCatch } from '../../utils/response.js';
import { formatAmount } from '../../utils.js';
import { GetCategoryCarryoverInputParser } from './input-parser.js';
import { GetCategoryCarryoverDataFetcher } from './data-fetcher.js';
import { GetCategoryCarryoverReportGenerator } from './report-generator.js';
import { GetCategoryCarryoverArgsSchema, type GetCategoryCarryoverArgs, type ToolInput } from '../../types.js';
import type { CategoryCarryoverReportRow } from './types.js';

interface BudgetCategoryGroup {
  id: string;
  name: string;
  is_income?: boolean;
  categories?: BudgetCategory[];
}

interface BudgetCategory {
  id: string;
  name: string;
  carryover?: number;
  budgeted?: number;
  spent?: number;
  balance?: number;
}

interface CategoryCarryoverRowInternal extends CategoryCarryoverReportRow {
  id: string;
  groupId: string;
  carryoverAmount: number;
  carryoverEnabled: boolean;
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
  name: 'get-category-carryover',
  description: 'Get category carryover amounts for a given month',
  inputSchema: toJSONSchema(GetCategoryCarryoverArgsSchema) as ToolInput,
};

export async function handler(args: GetCategoryCarryoverArgs): Promise<CallToolResult> {
  try {
    const input = new GetCategoryCarryoverInputParser().parse(args);
    const { month, minCarryover, groupId, includeZero } = input;

    const budgetMonth = await new GetCategoryCarryoverDataFetcher().fetch(month);
    const groups = budgetMonth.categoryGroups as unknown as BudgetCategoryGroup[];
    const normalizedGroups = groups.filter((group) => typeof group.id === 'string' && typeof group.name === 'string');
    const carryoverIsFlag = isCarryoverFlagMode(normalizedGroups);

    const rowsAll: CategoryCarryoverRowInternal[] = normalizedGroups.flatMap((group) => {
      if (group.is_income) {
        return [];
      }
      const categories = Array.isArray(group.categories) ? group.categories : [];
      return categories
        .filter((category) => typeof category.id === 'string' && typeof category.name === 'string')
        .map((category) => {
          const carryoverAmount = category.carryover ?? 0;
          return {
            category: category.name,
            group: group.name,
            carryover: formatCarryover(category.carryover, carryoverIsFlag),
            budgeted: formatOptionalAmount(category.budgeted),
            spent: formatOptionalAmount(category.spent),
            balance: formatOptionalAmount(category.balance),
            id: category.id,
            groupId: group.id,
            carryoverAmount,
            carryoverEnabled: category.carryover === 1,
          };
        });
    });

    let rows = rowsAll;
    if (!includeZero) {
      rows = rows.filter((row) => (carryoverIsFlag ? row.carryoverEnabled : row.carryoverAmount !== 0));
    }

    const totalCount = rowsAll.length;
    if (groupId) {
      rows = rows.filter((row) => row.groupId === groupId);
    }
    if (typeof minCarryover === 'number') {
      rows = rows.filter((row) =>
        carryoverIsFlag ? row.carryoverEnabled : Math.abs(row.carryoverAmount) >= minCarryover * 100
      );
    }

    const mappedRows = rows.map(
      ({ id: _id, groupId: _groupId, carryoverAmount: _carryoverAmount, carryoverEnabled: _carryoverEnabled, ...row }) =>
        row
    );

    const filterDescription = [
      `Month: ${month}`,
      includeZero ? 'Including zero carryover' : 'Excluding zero carryover',
      groupId ? `Group ID: ${groupId}` : null,
      typeof minCarryover === 'number' ? `Min carryover: $${minCarryover.toFixed(2)}` : null,
      carryoverIsFlag ? 'Carryover interpreted as On/Off status' : null,
    ]
      .filter(Boolean)
      .join(', ');

    const markdown = new GetCategoryCarryoverReportGenerator().generate(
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
