// ----------------------------
// TOOLS
// ----------------------------

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { initActualApi, shutdownActualApi } from '../actual-api.js';
import { error, errorFromCatch } from '../utils/response.js';

import * as balanceHistory from './balance-history/index.js';
import * as createCategoryGroup from './categories/create-category-group/index.js';
import * as createCategory from './categories/create-category/index.js';
import * as deleteCategoryGroup from './categories/delete-category-group/index.js';
import * as deleteCategory from './categories/delete-category/index.js';
import * as getGroupedCategories from './categories/get-grouped-categories/index.js';
import * as updateCategoryGroup from './categories/update-category-group/index.js';
import * as updateCategory from './categories/update-category/index.js';
import * as getAccounts from './get-accounts/index.js';
import * as getCashflowSummary from './get-cashflow-summary/index.js';
import * as getCategoryBudget from './get-category-budget/index.js';
import * as getCategoryCarryover from './get-category-carryover/index.js';
import * as getLargeTransactions from './get-large-transactions/index.js';
import * as getOverspentCategories from './get-overspent-categories/index.js';
import * as getRecurringTransactions from './get-recurring-transactions/index.js';
import * as getTransactions from './get-transactions/index.js';
import * as getTransfers from './get-transfers/index.js';
import * as getUncategorizedTransactions from './get-uncategorized-transactions/index.js';
import * as getUnreconciledTransactions from './get-unreconciled-transactions/index.js';
import * as monthlySummary from './monthly-summary/index.js';
import * as createPayee from './payees/create-payee/index.js';
import * as deletePayee from './payees/delete-payee/index.js';
import * as getPayees from './payees/get-payees/index.js';
import * as updatePayee from './payees/update-payee/index.js';
import * as createRule from './rules/create-rule/index.js';
import * as deleteRule from './rules/delete-rule/index.js';
import * as getRules from './rules/get-rules/index.js';
import * as updateRule from './rules/update-rule/index.js';
import * as spendingByCategory from './spending-by-category/index.js';
import * as deleteTransaction from './delete-transaction/index.js';
import * as updateTransaction from './update-transaction/index.js';
import * as createTransaction from './create-transaction/index.js';
import * as importTransactions from './import-transactions/index.js';
import * as replaceWithSplit from './replace-with-split/index.js';
import * as runBankSync from './run-bank-sync/index.js';
import * as setBudgetAmount from './set-budget-amount/index.js';
import * as setBudgetAmounts from './set-budget-amounts/index.js';
import * as setBudgetCarryover from './set-budget-carryover/index.js';
import * as createTag from './tags/create-tag/index.js';
import * as deleteAllTags from './tags/delete-all-tags/index.js';
import * as deleteTag from './tags/delete-tag/index.js';
import * as findTags from './tags/find-tags/index.js';
import * as getTags from './tags/get-tags/index.js';
import * as updateTag from './tags/update-tag/index.js';

const readTools = [
  getTransactions,
  spendingByCategory,
  monthlySummary,
  balanceHistory,
  getAccounts,
  getCashflowSummary,
  getCategoryBudget,
  getCategoryCarryover,
  getGroupedCategories,
  getLargeTransactions,
  getOverspentCategories,
  getPayees,
  getRecurringTransactions,
  getRules,
  getTags,
  getTransfers,
  getUncategorizedTransactions,
  getUnreconciledTransactions,
];

const writeTools = [
  createCategory,
  updateCategory,
  deleteCategory,
  createCategoryGroup,
  updateCategoryGroup,
  deleteCategoryGroup,
  createPayee,
  updatePayee,
  deletePayee,
  createRule,
  updateRule,
  deleteRule,
  updateTransaction,
  deleteTransaction,
  createTransaction,
  importTransactions,
  replaceWithSplit,
  runBankSync,
  setBudgetAmount,
  setBudgetAmounts,
  setBudgetCarryover,
  createTag,
  updateTag,
  deleteTag,
  deleteAllTags,
  findTags,
];

export const setupTools = (server: Server, enableWrite: boolean): void => {
  // Selecting available tools based on permissions
  const allTools = enableWrite ? [...readTools, ...writeTools] : readTools;

  /**
   * Handler for listing available tools
   */
  server.setRequestHandler(ListToolsRequestSchema, () => {
    return {
      tools: allTools.map((tool) => tool.schema),
    };
  });

  /**
   * Handler for calling tools
   */
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    try {
      await initActualApi();
      const { name, arguments: args } = request.params;

      const tool = allTools.find((t) => t.schema.name === name);
      if (!tool) {
        return error(`Unknown tool ${name}`);
      }

      // @ts-expect-error: Argument type is handled by Zod schema validation
      return await tool.handler(args);
    } catch (err) {
      console.error(`Error executing tool ${request.params.name}:`, err);
      return errorFromCatch(err);
    } finally {
      await shutdownActualApi();
    }
  });
};
