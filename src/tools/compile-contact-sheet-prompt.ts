/**
 * Tool: compile_contact_sheet_prompt
 * Compiles a complete contact sheet prompt from brief + plan + frames.
 * MVP 1.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CompileContactSheetPromptInputSchema } from '../domain/schemas.js';
import { compileContactSheetPrompt } from '../engine/prompt-compiler.js';
import type { ToolResult, CompileContactSheetPromptOutput } from '../domain/types.js';
import { VERSION } from '../domain/defaults.js';

export function registerCompileContactSheetPrompt(server: McpServer): void {
  server.tool(
    'compile_contact_sheet_prompt',
    'Compile a complete, provider-ready contact sheet prompt from a storyboard brief, plan, and frame breakdown. Returns prompt text plus structured PromptPackage JSON.',
    CompileContactSheetPromptInputSchema.shape,
    async (input) => {
      const output = compileContactSheetPrompt(
        input.brief,
        input.plan,
        input.frames,
        input.stylePresetId,
        input.customStylePhrasing,
        input.outputMode ?? 'json_and_prompt',
        input.providerAdapter ?? 'generic',
      );

      const toolResult: ToolResult<CompileContactSheetPromptOutput> = {
        ok: true,
        kind: 'contact_sheet_prompt',
        version: VERSION,
        data: output,
        markdown: `# Contact Sheet Prompt\n\n${output.prompt}`,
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
