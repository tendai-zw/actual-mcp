import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { createTag } from '../../../actual-api.js';
import { CreateTagArgs, CreateTagArgsSchema, ToolInput } from '../../../types.js';
import { errorFromCatch, successWithJson } from '../../../utils/response.js';

export const schema = {
  name: 'create-tag',
  description: 'Create or update a tag in Actual Budget.',
  inputSchema: toJSONSchema(CreateTagArgsSchema) as ToolInput,
};

export async function handler(args: CreateTagArgs): Promise<CallToolResult> {
  try {
    const validatedArgs = CreateTagArgsSchema.parse(args);
    const result = await createTag(validatedArgs);
    return successWithJson(result);
  } catch (err) {
    return errorFromCatch(err);
  }
}
