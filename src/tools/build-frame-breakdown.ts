/**
 * Tool: build_frame_breakdown
 * Converts a StoryboardPlan into N FrameSpecs.
 * MVP 1.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { BuildFrameBreakdownInputSchema } from '../domain/schemas.js';
import { buildFrames } from '../engine/frame-builder.js';
import { renderFrameBreakdownMarkdown } from '../engine/markdown-renderer.js';
import type { ToolResult, BuildFrameBreakdownOutput } from '../domain/types.js';
import { VERSION } from '../domain/defaults.js';

export function registerBuildFrameBreakdown(server: McpServer): void {
  server.tool(
    'build_frame_breakdown',
    'Convert a storyboard plan into a structured frame-by-frame breakdown. Enforces shot variety, product physics rules, and correct duration per frame.',
    BuildFrameBreakdownInputSchema.shape,
    async (input) => {
      const output = buildFrames(
        input.plan,
        input.brief,
        input.frameCount ?? 10,
        input.durationSec ?? 15,
        input.enforceProductPhysics ?? true,
        input.enforceShotVariety ?? true,
      );

      const toolResult: ToolResult<BuildFrameBreakdownOutput> = {
        ok: true,
        kind: 'frame_breakdown',
        version: VERSION,
        data: output,
        markdown: renderFrameBreakdownMarkdown(output),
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
