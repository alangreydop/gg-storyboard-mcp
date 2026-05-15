# StoryboardMCP - Task Plan

**Goal:** Build gg-storyboard-mcp: local STDIO MCP server in TypeScript for G&G product campaign storyboard planning + prompt compilation.  
**Design doc:** `/Users/alangreydop/Desktop/gg_storyboard_mcp_design.md`  
**PRD:** `~/.claude/PRPs/prds/gg-storyboard-mcp.prd.md`

## Current Phase: MVP 0

### Phase 0 — Skeleton [in_progress]

- [x] Create project directory
- [ ] package.json
- [ ] tsconfig.json
- [ ] .gitignore
- [ ] AGENTS.md
- [ ] src/index.ts
- [ ] src/server.ts
- [ ] src/tools/index.ts (barrel)
- [ ] src/domain/types.ts
- [ ] src/domain/schemas.ts
- [ ] src/domain/defaults.ts
- [ ] src/domain/errors.ts
- [ ] src/domain/ids.ts
- [ ] src/presets/styles.ts
- [ ] src/presets/providers.ts
- [ ] src/presets/layouts.ts
- [ ] src/presets/icons.ts
- [ ] src/tools/list-style-presets.ts
- [ ] src/tools/get-resource-doc.ts
- [ ] src/resources/registry.ts + 6 resource .md files
- [ ] src/prompts/registry.ts + 4 prompt files
- [ ] npm install + npm run build passes

### Phase 1 — Prompt Compiler [not_started]

- [ ] src/engine/brief-normalizer.ts
- [ ] src/engine/narrative-planner.ts
- [ ] src/engine/frame-builder.ts
- [ ] src/engine/prompt-compiler.ts
- [ ] src/engine/qa-engine.ts
- [ ] src/tools/plan-storyboard.ts
- [ ] src/tools/build-frame-breakdown.ts
- [ ] src/tools/compile-contact-sheet-prompt.ts
- [ ] src/tools/qa-storyboard-package.ts
- [ ] src/tests/fixtures/chimney-ice-cream.json
- [ ] src/tests/plan-storyboard.test.ts
- [ ] src/tests/frame-breakdown.test.ts
- [ ] npm test passes

### Phase 2 — Video Adapter [not_started]

- [ ] src/engine/video-compiler.ts
- [ ] src/engine/provider-adapter.ts
- [ ] src/tools/compile-video-prompt.ts
- [ ] src/tools/adapt-prompt-for-provider.ts
- [ ] src/tests/fixtures/bubble-tea.json
- [ ] src/tests/prompt-compiler.test.ts
- [ ] src/tests/qa-engine.test.ts

### Phase 3 — Campaign Pack [not_started]

- [ ] src/engine/markdown-renderer.ts
- [ ] src/tools/create-campaign-prompt-pack.ts
- [ ] src/tests/fixtures/bottle-drink.json
- [ ] src/tests/fixtures/generic-skincare.json
- [ ] src/tests/fixtures/broken-prompt.json
- [ ] All resource .md files complete
- [ ] examples/ + docs/

## Key Decisions

- STDIO transport for V1
- Tool 7 (create_campaign_prompt_pack) calls engine layer directly, not other MCP tools
- z.any() in design doc is a known placeholder — replace with proper Zod schemas
- operatorLanguage es/en, sheetLanguage en/es kept separate
- 8 style presets (4 Tenframe-inspired + 4 G&G-specific)
- 9 provider adapters: generic, gpt_image, midjourney, recraft, nano_banana, seedance, kling, runway, veo

## Errors Encountered

| Error | Attempt | Resolution |
|-------|---------|------------|
| (none yet) | | |
