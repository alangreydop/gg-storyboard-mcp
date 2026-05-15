# QA Checklist

**Version:** 0.1.0

All checks run by `qa_storyboard_package` tool. Severity: ERROR = blocks delivery, WARNING = review recommended, SUGGESTION = optional improvement.

## Structure QA

| Code | Severity | Check |
|------|----------|-------|
| STR_FRAME_COUNT | ERROR | `frameCount` in brief matches actual number of FrameSpec objects |
| STR_FRAME_DURATION | ERROR | `durationSec / frameCount` matches each frame's `durationSec` |
| STR_MISSING_CAPTIONS | ERROR | All frames have non-empty captions |
| STR_MISSING_LABELS | ERROR | All frames have non-empty labels |
| STR_LAYOUT_MISSING | ERROR | Contact sheet prompt includes layout instructions |
| STR_FRAME_ENUM | ERROR | Prompt body mentions correct number of frames (e.g., "10 frames") |
| STR_TITLE_MISSING | WARNING | Plan has a non-empty title |
| STR_SUBTITLE_MISSING | SUGGESTION | Plan has a subtitle |

## Product QA

| Code | Severity | Check |
|------|----------|-------|
| PROD_INVENTED_CLAIMS | ERROR | Prompt contains no invented claims, certifications, or health statements |
| PROD_MISSING_REFERENCE | ERROR | For `named_reference` mode: reference placeholder present in prompt |
| PROD_OVER_DESCRIBED | WARNING | For `named_reference` mode: packaging not described in excessive invented detail |
| PROD_PRODUCT_ABSENT | ERROR | For `named_reference`: product appears as hero in at least 2 frames |
| PROD_BACKGROUND_ONLY | WARNING | Product is background in all frames when it should be protagonist |

## Physics QA

| Code | Severity | Check |
|------|----------|-------|
| PHYS_LIQUID_TILT | ERROR | Liquid containers with tilt instruction include gravity-level surface language |
| PHYS_FOAM_GRAVITY | WARNING | Foam and toppings follow gravity language present for relevant frames |
| PHYS_CLONE_UNITS | WARNING | Multi-unit scenes include variation language |
| PHYS_SCALE_HAND | ERROR | If `handScaleReference` set, scale constraint language present |
| PHYS_DOF_EXCESSIVE | WARNING | No depth of field language stronger than f/2.8 equivalent |
| PHYS_IMPOSSIBLE_GRIP | ERROR | No description implying fingers intersecting product |

## Visual QA

| Code | Severity | Check |
|------|----------|-------|
| VIS_NO_WIDE_SHOT | WARNING | At least 1 wide or medium shot in the frame breakdown |
| VIS_NO_HERO_SHOT | WARNING | At least 1 hero-type shot present |
| VIS_NO_SHOT_VARIETY | WARNING | At least 3 different shot types used |
| VIS_NO_BRAND_READ | WARNING | For named_reference: at least 1 frame with clear label/brand visibility |

## IP / Safety QA

| Code | Severity | Check |
|------|----------|-------|
| IP_DIRECT_STUDIO_REF | ERROR | No direct reference to copyrighted studio names as style (e.g., "Pixar style") |
| IP_CHARACTER_FRANCHISE | ERROR | No use of copyrighted character names or franchises |
| IP_HEALTH_CLAIM | ERROR | No unverified health, performance, or medical claims |
| IP_BEFORE_AFTER | WARNING | Before/after implication flagged if not justified |

## Provider QA

| Code | Severity | Check |
|------|----------|-------|
| PROV_MIDJOURNEY_FLAGS | SUGGESTION | Midjourney adapter uses --ar and --no syntax |
| PROV_SEEDANCE_SHOTLIST | ERROR | Seedance prompts use shot-by-shot structure |
| PROV_NEGATIVE_INLINE | WARNING | Providers without native negative support have negatives woven into prompt body |
