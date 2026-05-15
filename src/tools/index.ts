/**
 * Tools barrel — registers all 9 tools on the McpServer.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerListStylePresets } from './list-style-presets.js';
import { registerGetResourceDoc } from './get-resource-doc.js';
import { registerPlanStoryboard } from './plan-storyboard.js';
import { registerBuildFrameBreakdown } from './build-frame-breakdown.js';
import { registerCompileContactSheetPrompt } from './compile-contact-sheet-prompt.js';
import { registerCompileVideoPrompt } from './compile-video-prompt.js';
import { registerQaStoryboardPackage } from './qa-storyboard-package.js';
import { registerAdaptPromptForProvider } from './adapt-prompt-for-provider.js';
import { registerCreateCampaignPromptPack } from './create-campaign-prompt-pack.js';

export function registerStoryboardTools(server: McpServer): void {
  // MVP 0
  registerListStylePresets(server);
  registerGetResourceDoc(server);

  // MVP 1
  registerPlanStoryboard(server);
  registerBuildFrameBreakdown(server);
  registerCompileContactSheetPrompt(server);
  registerQaStoryboardPackage(server);

  // MVP 2
  registerCompileVideoPrompt(server);
  registerAdaptPromptForProvider(server);

  // MVP 3
  registerCreateCampaignPromptPack(server);
}
