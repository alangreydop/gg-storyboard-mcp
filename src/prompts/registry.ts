/**
 * Prompts registry for StoryboardMCP.
 * Registers 4 workflow prompts.
 */

import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import {
  GG_BUILD_STORYBOARD_NAME,
  GG_BUILD_STORYBOARD_DESCRIPTION,
  GG_BUILD_STORYBOARD_MESSAGES,
} from './gg-build-storyboard.js';
import {
  GG_STORYBOARD_TO_SEEDANCE_NAME,
  GG_STORYBOARD_TO_SEEDANCE_DESCRIPTION,
  GG_STORYBOARD_TO_SEEDANCE_MESSAGES,
} from './gg-storyboard-to-seedance.js';
import {
  GG_PRODUCT_CAMPAIGN_PACK_NAME,
  GG_PRODUCT_CAMPAIGN_PACK_DESCRIPTION,
  GG_PRODUCT_CAMPAIGN_PACK_MESSAGES,
} from './gg-product-campaign-pack.js';
import {
  GG_QA_VISUAL_PROMPT_NAME,
  GG_QA_VISUAL_PROMPT_DESCRIPTION,
  GG_QA_VISUAL_PROMPT_MESSAGES,
} from './gg-qa-visual-prompt.js';

export function registerStoryboardPrompts(server: McpServer): void {
  server.prompt(
    GG_BUILD_STORYBOARD_NAME,
    GG_BUILD_STORYBOARD_DESCRIPTION,
    {
      brief: z.string().describe('Raw product campaign brief in Spanish or English'),
      style: z.string().optional().describe('Style preset ID or custom description'),
      provider: z.string().optional().describe('Target provider ID'),
      product_reference: z.string().optional().describe('true/false — use named product reference mode'),
    },
    (args) => {
      const text = GG_BUILD_STORYBOARD_MESSAGES[0].content.text
        .replace('{{brief}}', args.brief ?? '')
        .replace('{{style}}', args.style ?? 'not specified')
        .replace('{{provider}}', args.provider ?? 'generic')
        .replace('{{product_reference}}', args.product_reference ?? 'false');
      return {
        messages: [
          {
            role: 'user' as const,
            content: { type: 'text' as const, text },
          },
        ],
      };
    },
  );

  server.prompt(
    GG_STORYBOARD_TO_SEEDANCE_NAME,
    GG_STORYBOARD_TO_SEEDANCE_DESCRIPTION,
    {
      storyboard_package_json: z.string().describe('PromptPackage JSON string'),
      audio_policy: z.string().optional().describe('no_music_environment_only | music_allowed | silent'),
    },
    (args) => {
      const text = GG_STORYBOARD_TO_SEEDANCE_MESSAGES[0].content.text
        .replace('{{storyboard_package_json}}', args.storyboard_package_json ?? '{}')
        .replace('{{audio_policy}}', args.audio_policy ?? 'no_music_environment_only');
      return {
        messages: [
          {
            role: 'user' as const,
            content: { type: 'text' as const, text },
          },
        ],
      };
    },
  );

  server.prompt(
    GG_PRODUCT_CAMPAIGN_PACK_NAME,
    GG_PRODUCT_CAMPAIGN_PACK_DESCRIPTION,
    {
      brief: z.string().describe('Raw product campaign brief'),
      deliverables: z.string().optional().describe('Comma-separated deliverable list'),
      provider_targets: z.string().optional().describe('Comma-separated provider IDs'),
    },
    (args) => {
      const text = GG_PRODUCT_CAMPAIGN_PACK_MESSAGES[0].content.text
        .replace('{{brief}}', args.brief ?? '')
        .replace('{{deliverables}}', args.deliverables ?? 'contact_sheet,video_prompt,qa_report')
        .replace('{{provider_targets}}', args.provider_targets ?? 'generic');
      return {
        messages: [
          {
            role: 'user' as const,
            content: { type: 'text' as const, text },
          },
        ],
      };
    },
  );

  server.prompt(
    GG_QA_VISUAL_PROMPT_NAME,
    GG_QA_VISUAL_PROMPT_DESCRIPTION,
    {
      prompt: z.string().describe('PromptPackage JSON string to audit'),
      strictness: z.string().optional().describe('normal | strict | client_delivery'),
    },
    (args) => {
      const text = GG_QA_VISUAL_PROMPT_MESSAGES[0].content.text
        .replace('{{prompt}}', args.prompt ?? '{}')
        .replace('{{strictness}}', args.strictness ?? 'strict');
      return {
        messages: [
          {
            role: 'user' as const,
            content: { type: 'text' as const, text },
          },
        ],
      };
    },
  );
}
