/**
 * Tool: qa_storyboard_package
 * Audits a PromptPackage for structural, product, physics, visual, and IP issues.
 * MVP 1.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { QaStoryboardPackageInputSchema } from '../domain/schemas.js';
import { runQA } from '../engine/qa-engine.js';
import { renderQAReportMarkdown } from '../engine/markdown-renderer.js';
import type { ToolResult } from '../domain/types.js';
import { VERSION } from '../domain/defaults.js';

export function registerQaStoryboardPackage(server: McpServer): void {
  server.tool(
    'qa_storyboard_package',
    'Audit a prompt package before generation. Checks structure, product accuracy, physics rules, visual balance, and IP/safety compliance. Returns pass/fail score, errors, warnings, and suggestions.',
    QaStoryboardPackageInputSchema.shape,
    async (input) => {
      const qaReport = runQA(input.promptPackage, input.strictness ?? 'strict');

      const toolResult: ToolResult<typeof qaReport> = {
        ok: qaReport.passed,
        kind: 'qa_report',
        version: VERSION,
        data: qaReport,
        markdown: renderQAReportMarkdown(qaReport),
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
