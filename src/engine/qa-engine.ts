/**
 * QA engine — validates PromptPackage against all quality checks.
 * Structure, product, physics, visual, IP/safety, provider.
 */

import type { PromptPackage, QAReport, QAItem } from '../domain/types.js';

type Strictness = 'normal' | 'strict' | 'client_delivery';

// ---------------------------------------------------------------------------
// Structure QA
// ---------------------------------------------------------------------------

function checkStructure(pkg: PromptPackage, items: QAItem[]): void {
  const { brief, frames, plan } = pkg;

  // STR_FRAME_COUNT
  if (frames.length !== brief.frameCount) {
    items.push({
      severity: 'error',
      category: 'structure',
      code: 'STR_FRAME_COUNT',
      message: `Brief declares ${brief.frameCount} frames but package contains ${frames.length}.`,
      fix: `Ensure frames array has exactly ${brief.frameCount} elements.`,
    });
  }

  // STR_FRAME_DURATION
  const expectedDuration = brief.durationSec / brief.frameCount;
  for (const frame of frames) {
    const diff = Math.abs(frame.durationSec - expectedDuration);
    if (diff > 0.01) {
      items.push({
        severity: 'error',
        category: 'structure',
        code: 'STR_FRAME_DURATION',
        message: `Frame F${frame.index} has duration ${frame.durationSec}s but expected ${expectedDuration}s.`,
        frameIndex: frame.index,
        fix: `Set frame.durationSec = ${expectedDuration}`,
      });
    }
  }

  // STR_MISSING_CAPTIONS
  for (const frame of frames) {
    if (!frame.caption || frame.caption.trim() === '') {
      items.push({
        severity: 'error',
        category: 'structure',
        code: 'STR_MISSING_CAPTIONS',
        message: `Frame F${frame.index} is missing a caption.`,
        frameIndex: frame.index,
        fix: 'Add a descriptive caption to this frame.',
      });
    }
  }

  // STR_MISSING_LABELS
  for (const frame of frames) {
    if (!frame.label || frame.label.trim() === '') {
      items.push({
        severity: 'error',
        category: 'structure',
        code: 'STR_MISSING_LABELS',
        message: `Frame F${frame.index} is missing a label.`,
        frameIndex: frame.index,
      });
    }
  }

  // STR_LAYOUT_MISSING
  if (
    !pkg.contactSheetPrompt ||
    (
      !pkg.contactSheetPrompt.includes('LAYOUT') &&
      !pkg.contactSheetPrompt.includes('columns') &&
      !pkg.contactSheetPrompt.includes('grid') &&
      !pkg.contactSheetPrompt.includes('rows')
    )
  ) {
    items.push({
      severity: 'error',
      category: 'structure',
      code: 'STR_LAYOUT_MISSING',
      message: 'Contact sheet prompt does not include layout instructions.',
      fix: 'Include grid, columns, and rows description in the prompt.',
    });
  }

  // STR_TITLE_MISSING
  if (!plan.title || plan.title.trim() === '') {
    items.push({
      severity: 'warning',
      category: 'structure',
      code: 'STR_TITLE_MISSING',
      message: 'Plan is missing a title.',
    });
  }
}

// ---------------------------------------------------------------------------
// Product QA
// ---------------------------------------------------------------------------

function checkProduct(pkg: PromptPackage, items: QAItem[]): void {
  const { brief, frames, contactSheetPrompt } = pkg;

  if (brief.productMode === 'none') return;

  // PROD_MISSING_REFERENCE
  if (brief.productMode === 'named_reference') {
    const productName = brief.productName ?? 'PRODUCT';
    const refPattern = /\[REFERENCE IMAGE OF/i;
    if (!refPattern.test(contactSheetPrompt)) {
      items.push({
        severity: 'error',
        category: 'product',
        code: 'PROD_MISSING_REFERENCE',
        message: `Named reference mode but no [REFERENCE IMAGE OF ${productName}] placeholder found in prompt.`,
        fix: `Add [REFERENCE IMAGE OF ${productName}] to the prompt.`,
      });
    }
  }

  // PROD_PRODUCT_ABSENT — check for hero frames
  if (brief.productMode === 'named_reference') {
    const heroFrames = frames.filter(
      (f) => f.productPresence === 'hero' || f.productPresence === 'held',
    );
    if (heroFrames.length < 2) {
      items.push({
        severity: 'error',
        category: 'product',
        code: 'PROD_PRODUCT_ABSENT',
        message: `Named reference product appears in fewer than 2 frames as hero/held. Found: ${heroFrames.length}.`,
        fix: 'Ensure at least 2 frames have productPresence: hero or held.',
      });
    }
  }

  // PROD_INVENTED_CLAIMS — heuristic check
  const claimPatterns = [
    /award.winning/i,
    /clinically proven/i,
    /clínicamente probado/i,
    /patent/i,
    /patented/i,
    /fat.free/i,
    /sin grasa/i,
    /sugar.free/i,
    /sin azúcar/i,
    /organic certified/i,
    /certificado orgánico/i,
    /reduces? (weight|peso)/i,
    /anti.aging/i,
  ];

  const promptLower = contactSheetPrompt.toLowerCase();
  for (const pattern of claimPatterns) {
    if (pattern.test(promptLower)) {
      items.push({
        severity: 'error',
        category: 'product',
        code: 'PROD_INVENTED_CLAIMS',
        message: `Prompt may contain an invented or unverified product claim. Pattern: ${pattern}`,
        fix: 'Remove all unverified claims, certifications, and health statements.',
      });
      break; // one error is enough signal
    }
  }
}

// ---------------------------------------------------------------------------
// Physics QA
// ---------------------------------------------------------------------------

function checkPhysics(pkg: PromptPackage, items: QAItem[]): void {
  const { brief, frames, contactSheetPrompt } = pkg;
  const lower = brief.topic.toLowerCase();

  const hasLiquid =
    lower.includes('bebida') ||
    lower.includes('drink') ||
    lower.includes('café') ||
    lower.includes('coffee') ||
    lower.includes('tea') ||
    lower.includes('bubble') ||
    lower.includes('helado') ||
    lower.includes('ice cream') ||
    lower.includes('liquid') ||
    lower.includes('líquido');

  // PHYS_LIQUID_TILT
  if (hasLiquid) {
    const hasTiltCheck =
      /gravity/i.test(contactSheetPrompt) ||
      /nivel/i.test(contactSheetPrompt) ||
      /liquid surface/i.test(contactSheetPrompt) ||
      /superficie del líquido/i.test(contactSheetPrompt);

    if (!hasTiltCheck) {
      items.push({
        severity: 'error',
        category: 'physics',
        code: 'PHYS_LIQUID_TILT',
        message: 'Brief implies liquid content but no gravity/tilt physics language found in prompt.',
        fix: 'Add: "If container is tilted, liquid surface remains level with gravity."',
      });
    }
  }

  // PHYS_SCALE_HAND
  if (brief.character?.handSize === 'small_female_hand_160cm') {
    const hasScaleCheck =
      /160cm/i.test(contactSheetPrompt) ||
      /small.*hand/i.test(contactSheetPrompt) ||
      /realistic.*scale/i.test(contactSheetPrompt);

    if (!hasScaleCheck) {
      items.push({
        severity: 'error',
        category: 'physics',
        code: 'PHYS_SCALE_HAND',
        message: 'Small female hand scale reference set but no scale constraint language found.',
        fix: 'Add scale constraint for 160cm female hand reference.',
      });
    }
  }

  // PHYS_DOF_EXCESSIVE
  const doFPattern = /f\/[0-1]\.\d|bokeh|heavy blur|extreme blur|f1\.|f0\./i;
  if (doFPattern.test(contactSheetPrompt)) {
    items.push({
      severity: 'warning',
      category: 'physics',
      code: 'PHYS_DOF_EXCESSIVE',
      message: 'Prompt may request depth of field stronger than f/2.8 equivalent.',
      fix: 'Ensure DoF language specifies "no stronger than f/2.8 equivalent".',
    });
  }

  // PHYS_IMPOSSIBLE_GRIP
  const gripPattern = /finger.{0,20}(through|inside|pass)/i;
  if (gripPattern.test(contactSheetPrompt)) {
    items.push({
      severity: 'error',
      category: 'physics',
      code: 'PHYS_IMPOSSIBLE_GRIP',
      message: 'Prompt may describe an anatomically impossible grip.',
      fix: 'Remove any description of fingers intersecting or passing through the product.',
    });
  }
}

// ---------------------------------------------------------------------------
// Visual QA
// ---------------------------------------------------------------------------

function checkVisual(pkg: PromptPackage, items: QAItem[]): void {
  const { frames } = pkg;

  const shotTypes = new Set(frames.map((f) => f.shotType));

  // VIS_NO_WIDE_SHOT
  if (!shotTypes.has('wide') && !shotTypes.has('medium')) {
    items.push({
      severity: 'warning',
      category: 'visual',
      code: 'VIS_NO_WIDE_SHOT',
      message: 'No wide or medium shot in frame breakdown. Context may be missing.',
    });
  }

  // VIS_NO_HERO_SHOT
  const hasHeroFrame = frames.some(
    (f) => f.shotType === 'hero' || f.productPresence === 'hero',
  );
  if (!hasHeroFrame) {
    items.push({
      severity: 'warning',
      category: 'visual',
      code: 'VIS_NO_HERO_SHOT',
      message: 'No hero shot found. Product may lack a dominant presence frame.',
    });
  }

  // VIS_NO_SHOT_VARIETY
  if (shotTypes.size < 3) {
    items.push({
      severity: 'warning',
      category: 'visual',
      code: 'VIS_NO_SHOT_VARIETY',
      message: `Only ${shotTypes.size} distinct shot type(s). Recommend at least 3 for engaging storyboard.`,
    });
  }
}

// ---------------------------------------------------------------------------
// IP / Safety QA
// ---------------------------------------------------------------------------

function checkIPSafety(pkg: PromptPackage, items: QAItem[]): void {
  const { contactSheetPrompt } = pkg;

  // IP_DIRECT_STUDIO_REF
  const studioRefs = [
    'pixar', 'disney', 'dreamworks', 'studio ghibli', 'aardman',
    'illumination', 'blue sky', 'laika',
  ];
  const promptLower = contactSheetPrompt.toLowerCase();

  for (const studio of studioRefs) {
    if (promptLower.includes(studio)) {
      items.push({
        severity: 'error',
        category: 'ip_safety',
        code: 'IP_DIRECT_STUDIO_REF',
        message: `Direct copyright studio reference found: "${studio}". Replace with descriptive visual phrasing.`,
        fix: `Remove "${studio}" and describe the visual quality independently.`,
      });
    }
  }

  // IP_HEALTH_CLAIM
  const healthClaims = [
    'cures', 'treats', 'heals', 'clinically', 'medically', 'prevents',
    'anti-aging', 'anti aging', 'weight loss', 'lose weight', 'burn fat',
  ];
  for (const claim of healthClaims) {
    if (promptLower.includes(claim)) {
      items.push({
        severity: 'error',
        category: 'ip_safety',
        code: 'IP_HEALTH_CLAIM',
        message: `Unverified health/medical claim detected: "${claim}".`,
        fix: 'Remove all health, medical, or weight-loss claims.',
      });
    }
  }
}

// ---------------------------------------------------------------------------
// Score calculation
// ---------------------------------------------------------------------------

function calculateScore(errors: QAItem[], warnings: QAItem[]): number {
  let score = 100;
  score -= errors.length * 15;
  score -= warnings.length * 5;
  return Math.max(0, Math.min(100, score));
}

// ---------------------------------------------------------------------------
// Main QA runner
// ---------------------------------------------------------------------------

export function runQA(pkg: PromptPackage, strictness: Strictness): QAReport {
  const allItems: QAItem[] = [];

  checkStructure(pkg, allItems);
  checkProduct(pkg, allItems);
  checkPhysics(pkg, allItems);
  checkVisual(pkg, allItems);
  checkIPSafety(pkg, allItems);

  const errors = allItems.filter((i) => i.severity === 'error');
  const warnings = allItems.filter((i) => i.severity === 'warning');
  const suggestions = allItems.filter((i) => i.severity === 'suggestion');

  // In strict/client_delivery mode, warnings that would be suggestions in normal mode stay as warnings
  const score = calculateScore(errors, warnings);
  const passed = errors.length === 0;

  return {
    passed,
    score,
    errors,
    warnings,
    suggestions,
    fixedPrompt: undefined, // future: generate fixed prompt
  };
}
