# Roadmap

## MVP 0 — Skeleton ✅

- TypeScript project, STDIO server
- `list_style_presets`, `get_resource_doc`
- Build + test green

## MVP 1 — Prompt Compiler ✅

- `plan_storyboard`
- `build_frame_breakdown`
- `compile_contact_sheet_prompt`
- `qa_storyboard_package`
- Fixtures + tests

## MVP 2 — Video Adapter ✅

- `compile_video_prompt` (Seedance + generic video)
- `adapt_prompt_for_provider` (gpt_image, midjourney, recraft, nano_banana)
- Expanded QA

## MVP 3 — Campaign Pack ✅

- `create_campaign_prompt_pack` (engine-layer orchestration)
- All 6 resource docs
- 4 workflow prompts
- Handoff markdown

## MVP 4 — Orchestrator Integration (planned)

- HTTP transport with OAuth
- Job IDs for async work
- R2/D1 persistence
- Callback into G&G production orchestrator
- Brand profile ingestion (currently stub)
- Image reference upload pipeline

## Future considerations

- Multi-language sheet rendering (currently `en`/`es`)
- Brand memory with full profile support
- Frame-level diff QA between revisions
- Provider-specific test harness with synthetic generation
- HEAD/POV/POSE constraint vocabulary expansion
