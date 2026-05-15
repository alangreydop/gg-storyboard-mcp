# gg-storyboard-mcp

Local STDIO Model Context Protocol server for **product campaign storyboard planning**, contact sheet prompt generation, video prompt adaptation, and QA checks. Built for food, beverage, and product visual content.

**Version:** 0.1.0 · **Transport:** STDIO · **Runtime:** Node 20+

---

## What it does

Given a raw product campaign brief, the server produces:

1. A structured narrative **plan** with character, setting, frame flow, and risk flags
2. A frame-by-frame **breakdown** with shot mix, product physics rules, and continuity notes
3. A complete **contact sheet prompt** ready for GPT Image, Midjourney, Recraft, Nano Banana, or generic image generators
4. A shot-by-shot **video prompt** for Seedance (and generic adapters for Kling, Runway, Veo)
5. A **QA report** covering structure, product accuracy, physics, visual balance, and IP/safety
6. A full **campaign pack** with multiple variants and a handoff markdown

The server is a deterministic prompt compiler and QA engine. It does **not** call external APIs, generate images, or execute shell commands. It produces specifications and prompts that you (or another system) feed to image/video generators.

---

## Installation

```bash
npm install
npm run build
```

### Claude Code

```bash
claude mcp add gg-storyboard --transport stdio -- node /absolute/path/to/StoryboardMCP/build/index.js
```

Verify:

```bash
claude mcp list
claude mcp get gg-storyboard
```

Inside Claude Code:

```
/mcp
```

### Codex CLI

```bash
codex mcp add gg-storyboard -- /absolute/path/to/StoryboardMCP/build/index.js
```

Or add to `~/.codex/config.toml`:

```toml
[mcp_servers.gg-storyboard]
command = "/absolute/path/to/StoryboardMCP/build/index.js"
args = []
startup_timeout_sec = 10
tool_timeout_sec = 60
enabled = true
```

---

## Tools (9)

| Tool | Purpose |
|------|---------|
| `list_style_presets` | List 8 style presets (4 Tenframe-inspired + 4 G&G) |
| `get_resource_doc` | Read internal docs: anatomy, physics, presets, providers, QA, brand |
| `plan_storyboard` | Brief → StoryboardPlan with narrative arc, character, risk flags |
| `build_frame_breakdown` | Plan → N FrameSpecs with shot mix and physics notes |
| `compile_contact_sheet_prompt` | Full contact sheet prompt + PromptPackage JSON |
| `qa_storyboard_package` | Audit package: structure, product, physics, visual, IP/safety |
| `compile_video_prompt` | Shot-by-shot video prompt (Seedance / generic video) |
| `adapt_prompt_for_provider` | Rewrite prompt for gpt_image, midjourney, recraft, nano_banana, etc. |
| `create_campaign_prompt_pack` | Full multi-variant campaign pack with handoff markdown |

## Resources (6)

URIs under `gg-storyboard://spec/`:

- `storyboard-anatomy` — sheet structure, frame cells, shot mix guidelines
- `product-physics` — liquid gravity, scale, multi-unit variation, DoF, packaging integrity
- `style-presets` — 8 preset reference
- `provider-adapters` — 9 provider adapter reference
- `qa-checklist` — every QA check with severity and code
- `brand-memory-rules` — brand profile schema (stub in V1)

## Prompts (4)

- `gg_build_storyboard` — full workflow: plan → frames → compile → QA
- `gg_storyboard_to_seedance` — package → Seedance video prompt
- `gg_product_campaign_pack` — multi-piece campaign generation
- `gg_qa_visual_prompt` — audit a prompt before generation

---

## Non-negotiables

- All inputs validated with Zod — no `z.any()` in the codebase
- All tools return `{ ok, kind, version, data }` JSON envelope + markdown summary
- STDIO transport: **never** `console.log`, only `console.error` for diagnostics
- No external API calls, no shell execution, no filesystem access outside the package
- Real product mode uses `[REFERENCE IMAGE OF PRODUCT_NAME]` placeholders — no invented packaging detail
- Product physics rules enforced for food, drink, liquids, hands, and multi-product scenes
- No copyrighted studio names allowed as style descriptors

---

## Development

```bash
npm run dev          # tsx watch via src/index.ts
npm run build        # tsc + copy markdown assets
npm test             # vitest run
npm run test:watch   # vitest watch
npm run typecheck    # tsc --noEmit
```

---

## Architecture

```
src/
  index.ts          STDIO entrypoint (console.error only)
  server.ts         McpServer factory
  domain/           Types, Zod schemas, defaults, errors, IDs
  engine/           Brief normalizer, planner, frame builder, prompt/video compilers, QA engine, provider adapter
  presets/          8 style presets, 9 provider adapters, layouts, icons
  tools/            9 MCP tool registrations
  resources/        Registry + 6 markdown docs
  prompts/          Registry + 4 workflow prompts
  tests/            Vitest specs + fixtures
```

The campaign-pack tool calls the engine layer directly — it never invokes other registered MCP tools internally.

---

## License

MIT
