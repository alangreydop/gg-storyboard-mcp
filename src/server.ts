/**
 * MCP server factory for gg-storyboard-mcp.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerStoryboardTools } from './tools/index.js';
import { registerStoryboardResources } from './resources/registry.js';
import { registerStoryboardPrompts } from './prompts/registry.js';

export function createServer(): McpServer {
  const server = new McpServer({
    name: 'gg-storyboard-mcp',
    version: '0.1.0',
  });

  registerStoryboardTools(server);
  registerStoryboardResources(server);
  registerStoryboardPrompts(server);

  return server;
}
