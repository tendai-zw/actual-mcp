import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { successWithJson, errorFromCatch } from '../../../utils/response.js';
import { getTags } from '../../../actual-api.js';

export const schema = {
  name: 'get-tags',
  description: 'Retrieve all tags defined in Actual Budget.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
};

export async function handler(): Promise<CallToolResult> {
  try {
    const tags = await getTags();
    return successWithJson(tags);
  } catch (err) {
    return errorFromCatch(err);
  }
}
