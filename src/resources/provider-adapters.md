# Provider Adapters

**Version:** 0.1.0

9 provider adapters are available. Use `adapt_prompt_for_provider` tool to rewrite prompts.

## Image Providers

### generic

Portable format suitable for any image generation system.

- Prompt length: long
- Negative prompt: inline in body
- Structure: STYLE → LAYOUT → FRAMES → NEGATIVE

---

### gpt_image (OpenAI)

Natural language, structured sections. No separate negative prompt field.

- Weave negatives into positive descriptions
- For named_reference products: include `[REFERENCE IMAGE OF PRODUCT_NAME]`
- Request legible text explicitly, but assume it may fail
- No Midjourney-style flags

---

### midjourney

Visual, compact prompt language. Grid/layout first.

- Put layout description first
- Append `--ar 16:9` (or correct ratio) at the end
- Use `--no` only for critical negatives (max 5)
- Avoid long narrative sentences

---

### recraft

Formal, shape-focused descriptions. Good for graphic styles and clean composition.

- Favor shape and composition description over narrative
- Request shape/form preservation when using reference
- Less narrative, more formal descriptors

---

### nano_banana

Semantic and structured. Good at following complex rules when organized clearly.

- Separate product physics rules into a dedicated block
- Keep constraints explicit and numbered
- Use semantic structured language

---

## Video Providers

### seedance

Shot-by-shot video structure. Standard for G&G video prompt work.

**Structure:**
```
[OVERALL STYLE PREAMBLE]

SHOT 1 (0:00–0:01.5): [subject, action, camera, composition]
SHOT 2 (0:01.5–0:03.0): [subject, action, camera, composition]
...
SHOT 10 (0:13.5–0:15.0): [subject, action, camera, composition]

AUDIO: [policy]
CONTINUITY: [rules]
NEGATIVE: [instructions]
```

Rules:
- 10 shots for 15s videos (1.5s per shot)
- One clear action per shot
- No text overlay unless requested
- Audio: environment only unless music specified
- Include overall style preamble before shot list

---

### kling

V1: treated as generic video adapter until Kling-specific rules are documented.

---

### runway

V1: treated as generic video adapter until Runway-specific rules are documented. Supports image reference.

---

### veo (Google)

V1: treated as generic video adapter. No separate negative prompt field — weave negatives into positive descriptions.
