import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { findTags } from '../../../actual-api.js';
import { errorFromCatch, successWithJson } from '../../../utils/response.js';

export const schema = {
  name: 'find-tags',
  description: 'Scan transaction notes for #tags and create any missing tags.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
};

export async function handler(): Promise<CallToolResult> {
  try {
    const tags = await findTags();
    return successWithJson(tags);
  } catch (err) {
    return errorFromCatch(err);
  }
}
