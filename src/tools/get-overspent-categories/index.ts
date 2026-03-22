// Orchestrator for get-overspent-categories tool

import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { success, errorFromCatch } from '../../utils/response.js';
import { formatAmount } from '../../utils.js';
import { GetOverspentCategoriesInputParser } from './input-parser.js';
import { GetOverspentCategoriesDataFetcher } from './data-fetcher.js';
import { GetOverspentCategoriesReportGenerator } from './report-generator.js';
import { GetOverspentCategoriesArgsSchema, type GetOverspentCategoriesArgs, type ToolInput } from '../../types.js';
import type { OverspentCategoryReportRow } from './types.js';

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
}

interface OverspentCategoryRowInternal extends OverspentCategoryReportRow {
  id: string;
  groupId: string;
  overspentAmount: number;
}

function formatOptionalAmount(amount?: number): string {
  if (amount === undefined) {
    return 'N/A';
  }
  return formatAmount(amount);
}

export const schema = {
  name: 'get-overspent-categories',
  description: 'Get categories with negative balances for a given month',
  inputSchema: toJSONSchema(GetOverspentCategoriesArgsSchema) as ToolInput,
};

export async function handler(args: GetOverspentCategoriesArgs): Promise<CallToolResult> {
  try {
    const input = new GetOverspentCategoriesInputParser().parse(args);
    const { month, minOverspent, groupId } = input;

    const budgetMonth = await new GetOverspentCategoriesDataFetcher().fetch(month);
    const groups = budgetMonth.categoryGroups as unknown as BudgetCategoryGroup[];
    const normalizedGroups = groups.filter((group) => typeof group.id === 'string' && typeof group.name === 'string');

    let rows: OverspentCategoryRowInternal[] = normalizedGroups.flatMap((group) => {
      if (group.is_income) {
        return [];
      }
      const categories = Array.isArray(group.categories) ? group.categories : [];
      return categories
        .filter((category) => typeof category.id === 'string' && typeof category.name === 'string')
        .filter((category) => typeof category.balance === 'number' && category.balance < 0)
        .map((category) => {
          const overspent = Math.abs(category.balance ?? 0);
          return {
            category: category.name,
            group: group.name,
            budgeted: formatOptionalAmount(category.budgeted),
            spent: formatOptionalAmount(category.spent),
            balance: formatOptionalAmount(category.balance),
            overspent: formatAmount(overspent),
            id: category.id,
            groupId: group.id,
            overspentAmount: overspent,
          };
        });
    });

    const totalCount = rows.length;
    if (groupId) {
      rows = rows.filter((row) => row.groupId === groupId);
    }
    if (typeof minOverspent === 'number') {
      rows = rows.filter((row) => row.overspentAmount >= minOverspent * 100);
    }

    const mappedRows = rows.map(({ id: _id, groupId: _groupId, overspentAmount: _overspentAmount, ...row }) => row);

    const filterDescription = [
      `Month: ${month}`,
      groupId ? `Group ID: ${groupId}` : null,
      typeof minOverspent === 'number' ? `Min overspent: $${minOverspent.toFixed(2)}` : null,
    ]
      .filter(Boolean)
      .join(', ');

    const markdown = new GetOverspentCategoriesReportGenerator().generate(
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
