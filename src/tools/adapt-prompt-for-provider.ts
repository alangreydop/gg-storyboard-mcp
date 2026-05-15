/**
 * Tool: adapt_prompt_for_provider
 * Rewrites a prompt package for a specific provider.
 * MVP 2.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { AdaptPromptForProviderInputSchema } from '../domain/schemas.js';
import { adaptForProvider } from '../engine/provider-adapter.js';
import type { ToolResult, AdaptPromptForProviderOutput } from '../domain/types.js';
import { VERSION } from '../domain/defaults.js';

export function registerAdaptPromptForProvider(server: McpServer): void {
  server.tool(
    'adapt_prompt_for_provider',
    'Rewrite a storyboard prompt package for a specific image or video generation provider. Applies provider-specific syntax, structure, and limitations.',
    AdaptPromptForProviderInputSchema.shape,
    async (input) => {
      const output = adaptForProvider(
        input.promptPackage,
        input.provider,
        input.preserveStructure ?? true,
        input.includeNegativePrompt ?? true,
      );

      const toolResult: ToolResult<AdaptPromptForProviderOutput> = {
        ok: true,
        kind: 'adapted_prompt',
        version: VERSION,
        data: output,
        markdown: `# Prompt for ${output.provider}\n\n${output.prompt}${output.negativePrompt ? `\n\n**Negative:** ${output.negativePrompt}` : ''}`,
      };

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(toolResult, null, 2),
          },
        ],
      };
    },
  );
}
