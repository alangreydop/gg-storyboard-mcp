# Brand Memory Rules

**Version:** 0.1.0  
**Status:** Stub — full brand ingestion in MVP 3+

## Purpose

Brand memory allows the MCP to apply brand-specific constraints and visual DNA to storyboard generation. This prevents off-brand outputs and ensures consistency across campaigns.

## Brand Profile Schema (planned)

A brand profile contains:

- **brandProfileId**: unique identifier
- **brandName**: human-readable name
- **palette**: primary and secondary color hex codes
- **heroProduct**: name and product type
- **visualTone**: e.g., "warm artisan", "clean premium", "playful family"
- **allowedClaims**: list of verified claims that may appear
- **forbiddenClaims**: list of claims that must never appear
- **packagingReference**: description of primary SKU geometry and label hierarchy
- **visualDNA**: list of approved visual elements and associations
- **frequentErrors**: list of common generation mistakes for this brand
- **approvedPromptFragments**: list of pre-approved prompt snippets
- **forbiddenStyles**: styles that conflict with brand identity

## Usage (when implemented)

When `brandProfileId` is provided in a brief:

1. The brief normalizer loads the brand profile.
2. `mustInclude` is extended with approved prompt fragments.
3. `mustAvoid` is extended with forbidden claims and styles.
4. QA engine validates against brand-specific rules.

## Placeholder behavior in V1

In V1, `brandProfileId` is accepted but silently ignored. The field is reserved for MVP 3.

## Example Brand Profile (G&G internal)

```json
{
  "brandProfileId": "gg_internal",
  "brandName": "Grande & Gordo",
  "visualTone": "artisan food, warm, product-centric",
  "forbiddenClaims": ["diet", "weight loss", "fat-free", "guilt-free"],
  "frequentErrors": [
    "oversized product relative to hand",
    "liquid surface tilted with container",
    "invented nutritional claims"
  ]
}
```
