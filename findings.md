# Findings

## Design Doc Key Facts

- Package: gg-storyboard-mcp, type: module, ES2022, Node16 module resolution
- MCP SDK: @modelcontextprotocol/sdk (McpServer from server/mcp.js, StdioServerTransport from server/stdio.js)
- Zod: ^3.24.0
- Test runner: vitest
- Dev runner: tsx
- 9 tools, 6 resources, 4 prompts
- STDIO: console.error ONLY, stdout reserved for JSON-RPC
- Missing types to define: CharacterSpec, LegendIcon, RiskFlag, QAItem, StylePresetId, ProviderAdapterId
- z.any() in design = placeholder, replace with proper schemas

## Style Presets (8 total)

1. premium_3d_animation
2. claymation
3. realistic_ugc_ad
4. pov_style_ad
5. cinematic_product_ad
6. editorial_tabletop
7. handheld_food_docu
8. macro_texture_premium

## Provider Adapters (9 total)

generic, gpt_image, midjourney, recraft, nano_banana, seedance, kling, runway, veo

## QA Categories

Structure, Product, Physics, Visual, IP/Safety
