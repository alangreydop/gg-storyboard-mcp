/**
 * Tool: get_resource_doc
 * Returns internal resource documentation by ID.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { GetResourceDocInputSchema } from '../domain/schemas.js';
import { loadResourceContent, getResourceTitle } from '../resources/registry.js';
import type { ToolResult, GetResourceDocOutput } from '../domain/types.js';
import type { ResourceId } from '../domain/ids.js';
import { VERSION } from '../domain/defaults.js';

export function registerGetResourceDoc(server: McpServer): void {
  server.tool(
    'get_resource_doc',
    'Retrieve internal G&G Storyboard MCP documentation by resource ID. Use this to read storyboard anatomy, physics rules, style presets reference, provider adapters, QA checklist, or brand memory rules.',
    GetResourceDocInputSchema.shape,
    async (input) => {
      const resourceId = input.resourceId as ResourceId;
      const content = loadResourceContent(resourceId);
      const title = getResourceTitle(resourceId);

      const result: ToolResult<GetResourceDocOutput> = {
        ok: true,
        kind: 'resource_doc',
        version: VERSION,
        data: {
          resourceId,
          title,
          content,
          version: VERSION,
        },
        markdown: `# ${title}\n\n${content}`,
      };

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    },
  );
}
