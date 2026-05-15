/**
 * Tool: compile_video_prompt
 * Converts a PromptPackage into a provider-specific video prompt.
 * MVP 2.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { CompileVideoPromptInputSchema } from '../domain/schemas.js';
import { compileVideoPrompt } from '../engine/video-compiler.js';
import type { ToolResult, CompileVideoPromptOutput } from '../domain/types.js';
import { VERSION } from '../domain/defaults.js';

export function registerCompileVideoPrompt(server: McpServer): void {
  server.tool(
    'compile_video_prompt',
    'Convert a storyboard prompt package into a video generation prompt for a specific provider (Seedance, Kling, Runway, Veo, or generic video).',
    CompileVideoPromptInputSchema.shape,
    async (input) => {
      const output = compileVideoPrompt(
        input.promptPackage,
        input.provider ?? 'seedance',
        input.audioPolicy ?? 'no_music_environment_only',
        input.cameraContinuity ?? 'strict',
        input.textOverlayPolicy ?? 'no_text',
      );

      const toolResult: ToolResult<CompileVideoPromptOutput> = {
        ok: true,
        kind: 'video_prompt',
        version: VERSION,
        data: output,
        markdown: `# Video Prompt (${output.provider})\n\n${output.videoPrompt}`,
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
