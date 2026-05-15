# Install in Codex CLI

## Prerequisites

- Node 20+
- Codex CLI installed

## Build

```bash
cd /path/to/StoryboardMCP
npm install
npm run build
```

## Option A: CLI registration

```bash
codex mcp add gg-storyboard -- /absolute/path/to/StoryboardMCP/build/index.js
```

## Option B: config.toml (user scope)

Edit `~/.codex/config.toml`:

```toml
[mcp_servers.gg-storyboard]
command = "/absolute/path/to/StoryboardMCP/build/index.js"
args = []
startup_timeout_sec = 10
tool_timeout_sec = 60
enabled = true
required = false
```

## Option C: Project scope (trusted projects only)

Edit `.codex/config.toml` inside the project:

```toml
[mcp_servers.gg-storyboard]
command = "node"
args = ["./node_modules/gg-storyboard-mcp/build/index.js"]
enabled = true
```

> Only use project-scoped MCP servers in trusted projects.

## Verify

```bash
codex mcp list
```
