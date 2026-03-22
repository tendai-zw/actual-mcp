import { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { toJSONSchema } from 'zod';
import { getTags, updateTag } from '../../../actual-api.js';
import { ToolInput, UpdateTagArgs, UpdateTagArgsSchema } from '../../../types.js';
import { errorFromCatch, successWithJson } from '../../../utils/response.js';

export const schema = {
  name: 'update-tag',
  description: 'Update an existing tag (rename and/or update color/description).',
  inputSchema: toJSONSchema(UpdateTagArgsSchema) as ToolInput,
};

export async function handler(args: UpdateTagArgs): Promise<CallToolResult> {
  try {
    const validated = UpdateTagArgsSchema.parse(args);
    const tags = (await getTags()) as Array<{ id: string; tag: string; color?: string | null; description?: string | null }>;
    const existing = tags.find((t) => t.id === validated.id);

    if (!existing) {
      throw new Error(`Tag not found: ${validated.id}`);
    }

    const payload = {
      id: existing.id,
      tag: validated.tag ?? existing.tag,
      color: validated.color !== undefined ? validated.color : (existing.color ?? null),
      description: validated.description !== undefined ? validated.description : (existing.description ?? null),
    };

    const updated = await updateTag(payload);
    return successWithJson(updated);
  } catch (err) {
    return errorFromCatch(err);
  }
}
