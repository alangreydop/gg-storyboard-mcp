/**
 * Tool: list_style_presets
 * Returns all 8 style presets with metadata.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { ListStylePresetsInputSchema } from '../domain/schemas.js';
import { getAllStylePresets, getTenframeInspiredPresets, getGGSpecificPresets } from '../presets/styles.js';
import type { StylePreset, ToolResult, StylePresetListOutput } from '../domain/types.js';
import { VERSION } from '../domain/defaults.js';

function renderPresetsMarkdown(presets: StylePreset[]): string {
  const lines: string[] = [
    '# Style Presets',
    '',
    `${presets.length} preset(s) available:`,
    '',
  ];

  for (const preset of presets) {
    lines.push(`## ${preset.name} (\`${preset.id}\`)`);
    lines.push('');
    lines.push(`**Use when:** ${preset.useWhen.join(', ')}`);
    lines.push(`**Avoid when:** ${preset.avoidWhen.join(', ')}`);
    lines.push('');
    lines.push(`**Visual phrasing:**`);
    lines.push(`> ${preset.visualPhrasing}`);
    lines.push('');
  }

  return lines.join('\n');
}

export function registerListStylePresets(server: McpServer): void {
  server.tool(
    'list_style_presets',
    'List all available G&G storyboard style presets with metadata, visual phrasing, and usage guidance.',
    ListStylePresetsInputSchema.shape,
    async (input) => {
      const filter = input.filter ?? 'all';

      let presets: StylePreset[];
      switch (filter) {
        case 'tenframe_inspired':
          presets = getTenframeInspiredPresets();
          break;
        case 'gg_specific':
          presets = getGGSpecificPresets();
          break;
        default:
          presets = getAllStylePresets();
      }

      const result: ToolResult<StylePresetListOutput> = {
        ok: true,
        kind: 'style_preset_list',
        version: VERSION,
        data: { presets },
        markdown: renderPresetsMarkdown(presets),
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
