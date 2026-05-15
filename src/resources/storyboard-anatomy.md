# Storyboard Anatomy

**Version:** 0.1.0

## Overview

A G&G storyboard contact sheet is a single composite image containing all frames, laid out in a grid with metadata. It serves as the planning document before video or image generation.

## Sheet Structure

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER: Title | Subtitle | Duration | Frame count | Style   │
├────────┬────────┬────────┬────────┬────────────────────────┤
│ F1     │ F2     │ F3     │ F4     │ F5                      │
│ [img]  │ [img]  │ [img]  │ [img]  │ [img]                   │
│ Label  │ Label  │ Label  │ Label  │ Label                   │
│ Caption│ Caption│ Caption│ Caption│ Caption                 │
├────────┼────────┼────────┼────────┼─────────────────────────┤
│ F6     │ F7     │ F8     │ F9     │ F10                     │
│ [img]  │ [img]  │ [img]  │ [img]  │ [img]                   │
│ Label  │ Label  │ Label  │ Label  │ Label                   │
│ Caption│ Caption│ Caption│ Caption│ Caption                 │
├─────────────────────────────────────────────────────────────┤
│  FOOTER: Legend icons | Provider | QA status               │
└─────────────────────────────────────────────────────────────┘
```

## Header

Required fields:
- **Title**: uppercase, 2–5 words, product + campaign intent
- **Subtitle**: style preset name + platform
- **Duration**: e.g., "15s / 10 frames / 1.5s per frame"
- **Sheet language**: language of all visible text in frames

## Frame Cells

Each frame cell contains:
1. **Frame image area** (or placeholder box)
2. **Frame label**: e.g., "F1 – OPENING WIDE", numbered
3. **Duration stamp**: e.g., "0:00–0:01.5"
4. **Caption**: 1–2 lines max, describing the key action
5. **Icon refs**: small symbols from the legend (product, hand, liquid, etc.)

## Frame Naming Convention

```
F{index} – {INTENT_LABEL}
```

Examples:
- `F1 – OPENING WIDE`
- `F4 – PRODUCT HERO`
- `F8 – DETAIL MACRO`
- `F10 – CLOSE`

## Shot Mix Guidelines (10 frames)

| Shot Type | Minimum | Maximum | Purpose |
|-----------|---------|---------|---------|
| Wide | 1 | 2 | Establish context |
| Medium | 2 | 4 | Character/product interaction |
| Close-up | 2 | 4 | Emotional beat or label read |
| Macro | 1 | 2 | Texture / sensory detail |
| Hero | 1 | 2 | Product as protagonist |
| POV | 0 | 2 | Immersive interaction |

Avoid: 5+ consecutive close-ups without a wider shot. Always include at least 1 hero shot.

## Legend

The legend appears in the footer. Icons reference categories present in the frames.

Standard icons:
- 🎬 SHOT — shot type indicator
- 📦 PRODUCT — product presence
- ✋ HAND — human interaction
- 💧 LIQUID — liquid physics
- 🔭 MACRO — macro / extreme close-up
- ⚠️ RISK — physics or continuity flag
- 📝 TEXT — on-screen text or caption
- 🔗 CONT — continuity requirement

## Layout Variants

### 16:9 Landscape (default)
- 5 columns × 2 rows
- Suitable for: web preview, YouTube Shorts planning, e-commerce

### 9:16 Vertical
- 2 columns × 5 rows
- Suitable for: Instagram Reels, TikTok planning

### 1:1 Square
- 5 columns × 2 rows with square crop
- Suitable for: Instagram feed planning

## Footer

Required content:
- Icon legend for all icons used
- Provider target (e.g., "For: GPT Image / Midjourney / Seedance")
- QA status: PASS / WARN / BLOCKED

## Visible Text Language

`sheetLanguage` controls the language of all text visible inside the frame images (captions, labels, overlays). This is independent of `operatorLanguage` which controls the language of the tool output for the user.

- `sheetLanguage: 'en'` → frame text in English
- `sheetLanguage: 'es'` → frame text in Spanish
