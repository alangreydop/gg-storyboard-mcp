/**
 * Tool: plan_storyboard
 * Converts a raw brief into a structured StoryboardPlan.
 * MVP 1.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { PlanStoryboardInputSchema } from '../domain/schemas.js';
import { normalizeBrief } from '../engine/brief-normalizer.js';
import { planNarrative } from '../engine/narrative-planner.js';
import { renderPlanMarkdown } from '../engine/markdown-renderer.js';
import type { ToolResult, PlanStoryboardOutput } from '../domain/types.js';
import { VERSION } from '../domain/defaults.js';

export function registerPlanStoryboard(server: McpServer): void {
  server.tool(
    'plan_storyboard',
    'Convert a raw product campaign brief into a structured storyboard plan with narrative arc, character, setting, legend icons, and risk flags. Returns the plan and recommends next tool.',
    PlanStoryboardInputSchema.shape,
    async (input) => {
      const brief = normalizeBrief(input.brief, input.defaults);
      const result = planNarrative(brief, input.forceAssumptions ?? false);

      const output: PlanStoryboardOutput = {
        plan: result.plan,
        needsUserDecision: result.needsUserDecision,
        recommendedNextTool: result.recommendedNextTool,
      };

      const toolResult: ToolResult<PlanStoryboardOutput> = {
        ok: true,
        kind: 'storyboard_plan',
        version: VERSION,
        data: output,
        markdown: renderPlanMarkdown(result.plan, result.needsUserDecision, result.recommendedNextTool),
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
