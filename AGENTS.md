# AGENTS.md

## Project

This repository implements `gg-storyboard-mcp`, a local STDIO MCP server for Grande&Gordo product campaign storyboard planning and prompt compilation.

## Non-negotiables

- Do not add external API calls in V1.
- Do not execute shell commands from MCP tools.
- Do not read files outside the project directory.
- Do not use `console.log` in STDIO server code. Use `console.error` for diagnostics.
- All tool inputs must be validated with Zod. No `z.any()`.
- All tools must return `{ ok, kind, version, data }` plus a human-readable markdown summary.
- Product prompts must not invent claims, ingredients, certifications, awards, prices or medical/health outcomes.
- Real product mode must use `[REFERENCE IMAGE OF PRODUCT_NAME]` placeholders instead of long invented packaging descriptions.
- Product physics rules are mandatory for food, drink, liquids, hands and multi-product scenes.

## Build

```bash
npm install
npm run build
npm test
```

## Implementation order

1. Create domain schemas (`src/domain/`).
2. Implement style presets and provider adapters (`src/presets/`).
3. Implement QA engine (`src/engine/qa-engine.ts`).
4. Implement `plan_storyboard`.
5. Implement `build_frame_breakdown`.
6. Implement `compile_contact_sheet_prompt`.
7. Implement `compile_video_prompt`.
8. Implement `adapt_prompt_for_provider`.
9. Implement `create_campaign_prompt_pack` (calls engine layer directly, never other MCP tools).
10. Register MCP tools, resources, and prompts.
11. Add fixtures and tests.

## Done means

- `npm run build` passes.
- `npm test` passes.
- `node build/index.js` starts a valid MCP STDIO server.
- Claude Code can add it with `claude mcp add`.
- `list_style_presets` returns 8 presets.
- `get_resource_doc` returns all 6 core docs.
- `qa_storyboard_package` catches deliberately invalid packages.
- `compile_contact_sheet_prompt` produces a complete 10-frame prompt for the chimney cake fixture.
- `compile_video_prompt` produces a 10-shot 15-second prompt.

## File map

```
src/
  index.ts           — STDIO entrypoint
  server.ts          — McpServer factory
  domain/
    types.ts         — All TypeScript interfaces
    schemas.ts       — Zod schemas
    defaults.ts      — Default values
    errors.ts        — Error classes
    ids.ts           — ID generation
  engine/
    brief-normalizer.ts
    narrative-planner.ts
    frame-builder.ts
    prompt-compiler.ts
    video-compiler.ts
    qa-engine.ts
    provider-adapter.ts
    markdown-renderer.ts
  presets/
    styles.ts        — 8 style presets
    providers.ts     — 9 provider adapters
    layouts.ts       — Layout definitions
    icons.ts         — Legend icons
  tools/
    index.ts         — Barrel + registerStoryboardTools
    list-style-presets.ts
    get-resource-doc.ts
    plan-storyboard.ts
    build-frame-breakdown.ts
    compile-contact-sheet-prompt.ts
    compile-video-prompt.ts
    qa-storyboard-package.ts
    adapt-prompt-for-provider.ts
    create-campaign-prompt-pack.ts
  resources/
    registry.ts      — registerStoryboardResources
    storyboard-anatomy.md
    product-physics-rules.md
    style-presets.md
    provider-adapters.md
    qa-checklist.md
    brand-memory-rules.md
  prompts/
    registry.ts      — registerStoryboardPrompts
    gg-build-storyboard.ts
    gg-storyboard-to-seedance.ts
    gg-product-campaign-pack.ts
    gg-qa-visual-prompt.ts
  tests/
    plan-storyboard.test.ts
    frame-breakdown.test.ts
    prompt-compiler.test.ts
    qa-engine.test.ts
    fixtures/
      chimney-ice-cream.json
      bubble-tea.json
      bottle-drink.json
      generic-skincare.json
      broken-prompt.json
```
