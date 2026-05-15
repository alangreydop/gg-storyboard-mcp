/**
 * Resources registry for StoryboardMCP.
 * Exposes 6 internal docs + 3 example resources via MCP resource protocol.
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { ResourceId } from '../domain/ids.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const RESOURCE_FILES: Record<ResourceId, string> = {
  storyboard_anatomy: 'storyboard-anatomy.md',
  product_physics_rules: 'product-physics-rules.md',
  style_presets: 'style-presets.md',
  provider_adapters: 'provider-adapters.md',
  qa_checklist: 'qa-checklist.md',
  brand_memory_rules: 'brand-memory-rules.md',
};

const RESOURCE_TITLES: Record<ResourceId, string> = {
  storyboard_anatomy: 'Storyboard Anatomy',
  product_physics_rules: 'Product Physics Rules',
  style_presets: 'Style Presets Reference',
  provider_adapters: 'Provider Adapters Reference',
  qa_checklist: 'QA Checklist',
  brand_memory_rules: 'Brand Memory Rules',
};

const URI_BASE = 'gg-storyboard://spec/';

const RESOURCE_URIS: Record<ResourceId, string> = {
  storyboard_anatomy: `${URI_BASE}storyboard-anatomy`,
  product_physics_rules: `${URI_BASE}product-physics`,
  style_presets: `${URI_BASE}style-presets`,
  provider_adapters: `${URI_BASE}provider-adapters`,
  qa_checklist: `${URI_BASE}qa-checklist`,
  brand_memory_rules: `${URI_BASE}brand-memory-rules`,
};

export function loadResourceContent(resourceId: ResourceId): string {
  const filename = RESOURCE_FILES[resourceId];
  const filePath = join(__dirname, filename);
  return readFileSync(filePath, 'utf-8');
}

export function getResourceTitle(resourceId: ResourceId): string {
  return RESOURCE_TITLES[resourceId];
}

export function registerStoryboardResources(server: McpServer): void {
  const resourceIds = Object.keys(RESOURCE_FILES) as ResourceId[];

  for (const resourceId of resourceIds) {
    const uri = RESOURCE_URIS[resourceId];
    const title = RESOURCE_TITLES[resourceId];

    server.resource(
      resourceId,
      uri,
      { description: `G&G Storyboard MCP: ${title}` },
      async () => {
        const content = loadResourceContent(resourceId);
        return {
          contents: [
            {
              uri,
              mimeType: 'text/markdown',
              text: content,
            },
          ],
        };
      },
    );
  }
}
