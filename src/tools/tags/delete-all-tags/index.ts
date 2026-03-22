import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { deleteAllTags } from '../../../actual-api.js';
import { DeleteAllTagsArgs, DeleteAllTagsArgsSchema, ToolInput } from '../../../types.js';
import { errorFromCatch, successWithJson } from '../../../utils/response.js';

export const schema = {
  name: 'delete-all-tags',
  description: 'Delete multiple tags by ID.',
  inputSchema: toJSONSchema(DeleteAllTagsArgsSchema) as ToolInput,
};

export async function handler(args: DeleteAllTagsArgs): Promise<CallToolResult> {
  try {
    const validated = DeleteAllTagsArgsSchema.parse(args);
    const deleted = await deleteAllTags(validated.ids);
    return successWithJson({ deleted });
  } catch (err) {
    return errorFromCatch(err);
  }
}
