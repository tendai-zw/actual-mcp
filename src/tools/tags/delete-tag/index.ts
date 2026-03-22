import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { deleteTag, getTags } from '../../../actual-api.js';
import { DeleteTagArgs, DeleteTagArgsSchema, ToolInput } from '../../../types.js';
import { errorFromCatch, successWithJson } from '../../../utils/response.js';

export const schema = {
  name: 'delete-tag',
  description: 'Delete one tag by ID.',
  inputSchema: toJSONSchema(DeleteTagArgsSchema) as ToolInput,
};

export async function handler(args: DeleteTagArgs): Promise<CallToolResult> {
  try {
    const validated = DeleteTagArgsSchema.parse(args);
    const tags = (await getTags()) as Array<{ id: string; tag: string; color?: string | null; description?: string | null }>;
    const existing = tags.find((t) => t.id === validated.id);

    if (!existing) {
      throw new Error(`Tag not found: ${validated.id}`);
    }

    const deleted = await deleteTag(existing);
    return successWithJson({ deleted });
  } catch (err) {
    return errorFromCatch(err);
  }
}
