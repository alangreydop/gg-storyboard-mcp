/**
 * Tool: create_campaign_prompt_pack
 * Generates a multi-piece campaign pack by calling engine layer directly.
 * MVP 3.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CreateCampaignPromptPackInputSchema } from '../domain/schemas.js';
import { buildCampaignPack } from '../engine/prompt-compiler.js';
import type { ToolResult, CampaignPromptPack } from '../domain/types.js';
import { VERSION } from '../domain/defaults.js';

export function registerCreateCampaignPromptPack(server: McpServer): void {
  server.tool(
    'create_campaign_prompt_pack',
    'Generate a multi-piece campaign prompt pack from a raw brief. Produces contact sheet prompts, video prompts, hero image prompts, UGC variants, and QA reports for multiple deliverables in one call.',
    CreateCampaignPromptPackInputSchema.shape,
    async (input) => {
      const pack = buildCampaignPack(
        input.brief,
        input.deliverables ?? ['contact_sheet', 'video_prompt', 'qa_report'],
        input.variantCount ?? 3,
        input.providerTargets ?? ['generic'],
      );

      const toolResult: ToolResult<CampaignPromptPack> = {
        ok: true,
        kind: 'campaign_prompt_pack',
        version: VERSION,
        data: pack,
        markdown: pack.handoffMarkdown,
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
