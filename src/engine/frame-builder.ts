/**
 * Frame builder — converts a StoryboardPlan into N FrameSpecs.
 * Enforces shot variety and product physics rules.
 */

import type {
  StoryboardBrief,
  StoryboardPlan,
  FrameSpec,
  BuildFrameBreakdownOutput,
  RiskFlag,
} from '../domain/types.js';
import { MIN_PRODUCT_HERO_FRAMES } from '../domain/defaults.js';

type ShotType = FrameSpec['shotType'];
type ProductPresence = FrameSpec['productPresence'];

interface FrameTemplate {
  shotType: ShotType;
  productPresence: ProductPresence;
  captionTemplate: string;
  subjectTemplate: string;
  actionTemplate: string;
  compositionTemplate: string;
}

const STANDARD_FRAME_TEMPLATES: FrameTemplate[] = [
  {
    shotType: 'wide',
    productPresence: 'background',
    captionTemplate: 'Opening context',
    subjectTemplate: 'Setting and environment',
    actionTemplate: 'Establish scene context',
    compositionTemplate: 'Wide establishing shot, balanced composition',
  },
  {
    shotType: 'medium',
    productPresence: 'held',
    captionTemplate: 'Product reveal',
    subjectTemplate: 'Character with product',
    actionTemplate: 'Character brings product into frame',
    compositionTemplate: 'Medium framing, character and product centered',
  },
  {
    shotType: 'close_up',
    productPresence: 'held',
    captionTemplate: 'Interaction begins',
    subjectTemplate: 'Hands interacting with product',
    actionTemplate: 'First product interaction — open, hold, or approach',
    compositionTemplate: 'Close-up of hands and product top portion',
  },
  {
    shotType: 'medium',
    productPresence: 'hero',
    captionTemplate: 'Action beat',
    subjectTemplate: 'Product in action',
    actionTemplate: 'Main product interaction or usage moment',
    compositionTemplate: 'Product centered, slight movement, action framing',
  },
  {
    shotType: 'close_up',
    productPresence: 'detail',
    captionTemplate: 'Sensory detail',
    subjectTemplate: 'Product surface or texture',
    actionTemplate: 'Close reveal of key texture, pour, or tactile moment',
    compositionTemplate: 'Extreme close-up on product detail',
  },
  {
    shotType: 'hero',
    productPresence: 'hero',
    captionTemplate: 'Hero shot',
    subjectTemplate: 'Product as protagonist',
    actionTemplate: 'Full brand read — product dominant in frame',
    compositionTemplate: 'Hero composition, product front and center, brand readable',
  },
  {
    shotType: 'medium',
    productPresence: 'held',
    captionTemplate: 'Second interaction',
    subjectTemplate: 'Character and product',
    actionTemplate: 'Secondary usage or benefit reveal',
    compositionTemplate: 'Medium framing with product active in scene',
  },
  {
    shotType: 'macro',
    productPresence: 'detail',
    captionTemplate: 'Macro insert',
    subjectTemplate: 'Product macro surface',
    actionTemplate: 'Reinforce sensory quality and material',
    compositionTemplate: 'Macro lens, shallow depth of field no stronger than f/2.8',
  },
  {
    shotType: 'close_up',
    productPresence: 'hero',
    captionTemplate: 'Character or setting close',
    subjectTemplate: 'Character expression or environment detail',
    actionTemplate: 'Emotional beat or setting close',
    compositionTemplate: 'Tight framing on expressive detail',
  },
  {
    shotType: 'hero',
    productPresence: 'hero',
    captionTemplate: 'Closing hero',
    subjectTemplate: 'Product in final position',
    actionTemplate: 'Product + setting final frame — exit moment',
    compositionTemplate: 'Clean closing composition, product readable, exit implied',
  },
];

function buildPhysicsNotes(
  brief: StoryboardBrief,
  template: FrameTemplate,
  frameIndex: number,
): string[] {
  const notes: string[] = [];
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
    lower.includes('líquido') ||
    lower.includes('liquid');

  if (hasLiquid && template.productPresence !== 'none') {
    notes.push(
      'If container is tilted, liquid surface remains level with gravity. Internal layers deform with tilt.',
    );
    notes.push(
      'Foam, toppings, and inclusions follow gravity.',
    );
  }

  if (
    brief.character?.handSize === 'small_female_hand_160cm' &&
    (template.productPresence === 'held' || template.shotType === 'close_up')
  ) {
    notes.push(
      'Maintain realistic product scale for small female hand (160cm reference). Product must not appear oversized.',
    );
  }

  if (template.shotType === 'macro') {
    notes.push('Depth of field: no stronger than f/2.8 equivalent. Product context must remain readable.');
  }

  return notes;
}

function buildNegativeInstructions(
  brief: StoryboardBrief,
  template: FrameTemplate,
): string[] {
  const negatives: string[] = [];

  if (brief.productMode === 'named_reference') {
    negatives.push('Do not invent product claims, certifications, or flavors.');
    negatives.push('Do not reinterpret packaging geometry or color blocking.');
  }

  if (
    brief.stylePreset === 'premium_3d_animation' ||
    (brief.customStyle && brief.customStyle.toLowerCase().includes('3d'))
  ) {
    negatives.push('Do not reference any specific copyrighted animation studio by name.');
  }

  negatives.push('No text overlays unless explicitly specified in this frame.');

  return negatives;
}

function countShotMix(frames: FrameSpec[]): BuildFrameBreakdownOutput['shotMix'] {
  const mix = { wide: 0, medium: 0, closeUp: 0, macro: 0, hero: 0, pov: 0, topDown: 0 };
  for (const f of frames) {
    switch (f.shotType) {
      case 'wide': mix.wide++; break;
      case 'medium': mix.medium++; break;
      case 'close_up': mix.closeUp++; break;
      case 'macro': mix.macro++; break;
      case 'hero': mix.hero++; break;
      case 'pov': mix.pov++; break;
      case 'top_down': mix.topDown++; break;
    }
  }
  return mix;
}

function buildContinuityMap(frames: FrameSpec[]): string[] {
  const map: string[] = [];
  for (let i = 1; i < frames.length; i++) {
    const prev = frames[i - 1];
    const curr = frames[i];
    if (prev.shotType === 'wide' && curr.shotType === 'close_up') {
      map.push(`F${prev.index}→F${curr.index}: cut from wide to close — maintain consistent lighting direction.`);
    }
    if (prev.productPresence === 'held' && curr.productPresence === 'hero') {
      map.push(`F${prev.index}→F${curr.index}: product transitions from held to hero — maintain consistent product position.`);
    }
  }
  return map;
}

function identifyRiskFlags(
  frames: FrameSpec[],
  brief: StoryboardBrief,
): RiskFlag[] {
  const flags: RiskFlag[] = [];

  const heroFrames = frames.filter(
    (f) => f.productPresence === 'hero',
  );

  if (brief.productMode === 'named_reference' && heroFrames.length < MIN_PRODUCT_HERO_FRAMES) {
    flags.push({
      severity: 'warning',
      code: 'RISK_INSUFFICIENT_HERO_FRAMES',
      message: `Named reference product has only ${heroFrames.length} hero frame(s). Minimum recommended: ${MIN_PRODUCT_HERO_FRAMES}.`,
    });
  }

  const shotTypes = new Set(frames.map((f) => f.shotType));
  if (shotTypes.size < 3) {
    flags.push({
      severity: 'warning',
      code: 'RISK_LOW_SHOT_VARIETY',
      message: `Only ${shotTypes.size} distinct shot type(s). Recommend at least 3 for engaging storyboard.`,
    });
  }

  return flags;
}

export function buildFrames(
  plan: StoryboardPlan,
  brief: StoryboardBrief,
  frameCount: number,
  durationSec: number,
  enforceProductPhysics: boolean,
  _enforceShotVariety: boolean,
): BuildFrameBreakdownOutput {
  const frameDuration = durationSec / frameCount;
  const productName = brief.productName ?? 'PRODUCT';
  const productRef =
    brief.productMode === 'named_reference'
      ? `[REFERENCE IMAGE OF ${productName}]`
      : 'the product';

  const frames: FrameSpec[] = [];

  for (let i = 0; i < frameCount; i++) {
    const templateIndex = Math.min(i, STANDARD_FRAME_TEMPLATES.length - 1);
    const template = STANDARD_FRAME_TEMPLATES[templateIndex];
    const flowHint = plan.frameFlow[i] ?? `F${i + 1}: Beat ${i + 1}`;

    // Extract label from flow hint (after "F{n}: ")
    const labelMatch = flowHint.match(/F\d+:\s*(.+)/);
    const labelText = labelMatch ? labelMatch[1] : flowHint;

    const physicsNotes = enforceProductPhysics
      ? buildPhysicsNotes(brief, template, i + 1)
      : [];

    const frame: FrameSpec = {
      index: i + 1,
      label: labelText.toUpperCase().slice(0, 40),
      durationSec: frameDuration,
      caption: template.captionTemplate,
      iconRefs: plan.legendIcons.map((l) => l.symbol).slice(0, 3),
      shotType: template.shotType,
      subject: template.subjectTemplate.replace(/product/gi, productRef),
      action: template.actionTemplate.replace(/product/gi, productRef),
      composition: template.compositionTemplate,
      camera: `${template.shotType === 'macro' ? 'Macro lens' : template.shotType === 'wide' ? 'Wide angle' : 'Standard lens'}, stable`,
      lighting: plan.riskFlags.some((r) => r.code.includes('LIQUID'))
        ? 'Consistent directional light'
        : 'Natural or studio light matching style preset',
      productPresence:
        brief.productMode === 'none' ? 'none' : template.productPresence,
      physicsNotes: physicsNotes.length > 0 ? physicsNotes : undefined,
      continuityNotes: undefined,
      negativeInstructions: buildNegativeInstructions(brief, template),
    };

    frames.push(frame);
  }

  const shotMix = countShotMix(frames);
  const continuityMap = buildContinuityMap(frames);
  const riskFlags = identifyRiskFlags(frames, brief);

  return { frames, shotMix, continuityMap, riskFlags };
}
