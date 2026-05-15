#!/usr/bin/env node
/**
 * G&G Storyboard MCP — STDIO entrypoint.
 *
 * IMPORTANT: Do not use console.log here. stdout transports JSON-RPC.
 * All diagnostic output goes to console.error.
 */

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './server.js';

async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('G&G Storyboard MCP v0.1.0 running on stdio');
}

main().catch((error: unknown) => {
  console.error('Fatal error in G&G Storyboard MCP:', error);
  process.exit(1);
});
