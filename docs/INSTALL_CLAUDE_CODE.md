# Install in Claude Code

## Prerequisites

- Node 20+
- Claude Code CLI installed

## Build

```bash
cd /path/to/StoryboardMCP
npm install
npm run build
```

## Register

```bash
claude mcp add gg-storyboard --transport stdio -- node /absolute/path/to/StoryboardMCP/build/index.js
```

Or with JSON config:

```bash
claude mcp add-json gg-storyboard '{"type":"stdio","command":"node","args":["/absolute/path/to/StoryboardMCP/build/index.js"],"env":{}}'
```

## Verify

```bash
claude mcp list
claude mcp get gg-storyboard
```

Expected:

```
gg-storyboard: node /absolute/path/to/StoryboardMCP/build/index.js - ✓ Connected
```

## Use inside Claude Code

```
/mcp
```

Then call any of the 9 tools or 4 prompts. Example:

```
Use plan_storyboard with this brief: "Helado tipo chimney cake, vertical Reels, 15s, named product reference"
```

## Troubleshooting

**Tool list empty?** Restart Claude Code after registering.

**ENOENT on resource docs?** Run `npm run build` again — the build script copies `.md` resource files into `build/`.

**Server fails to start?** Check Node version with `node --version` (must be 20+).
