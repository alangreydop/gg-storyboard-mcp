/**
 * Narrative planner — builds a StoryboardPlan from a normalized brief.
 * Deterministic: same brief always produces the same plan structure.
 */

import type { StoryboardBrief, StoryboardPlan, LegendIcon, RiskFlag } from '../domain/types.js';
import type { PlanStoryboardOutput } from '../domain/types.js';
import { getDefaultLegendIcons } from '../presets/icons.js';

/**
 * Builds the narrative arc description from the brief.
 */
function buildNarrativeArc(brief: StoryboardBrief): string {
  const productPart =
    brief.productMode === 'named_reference' && brief.productName
      ? `featuring ${brief.productName}`
      : brief.productMode === 'generic'
        ? 'featuring a product'
        : 'without product focus';

  const platformPart = brief.platform ? ` for ${brief.platform.replace('_', ' ')}` : '';
  const durationPart = `${brief.durationSec}s / ${brief.frameCount} frames`;
  const stylePart = `${brief.stylePreset} style`;

  return `${durationPart} ${stylePart} storyboard ${productPart}${platformPart}. Open → Interaction → Hero → Close.`;
}

/**
 * Builds a default frame flow for N frames.
 * Follows: context → character/product intro → interaction beats → hero shot → close.
 */
function buildFrameFlow(brief: StoryboardBrief): string[] {
  const n = brief.frameCount;
  const flow: string[] = [];

  if (n <= 3) {
    return ['Opening context', 'Product hero', 'Closing moment'];
  }

  // Standard flow for 10 frames
  const templates = [
    'Opening wide — establish context and setting',
    'Medium — character introduction or product reveal',
    'Close-up — first product detail or interaction begins',
    'Action beat — main product interaction',
    'Detail close-up — texture, pour, bite, or tactile moment',
    'Hero shot — product as protagonist, full brand read',
    'Continuation beat — second interaction or benefit reveal',
    'Macro or detail insert — reinforce sensory quality',
    'Character reaction or environment close',
    'Closing hero — product + setting, exit frame',
  ];

  for (let i = 0; i < n; i++) {
    if (i < templates.length) {
      flow.push(`F${i + 1}: ${templates[i]}`);
    } else {
      flow.push(`F${i + 1}: Additional beat ${i + 1}`);
    }
  }

  return flow;
}

/**
 * Determines which legend icons are needed based on the brief.
 */
function determineLegendIcons(brief: StoryboardBrief): LegendIcon[] {
  const labels: string[] = ['SHOT'];

  if (brief.productMode !== 'none') labels.push('PRODUCT');
  if (brief.character) labels.push('HAND');

  const lower = brief.topic.toLowerCase();
  if (
    lower.includes('bebida') ||
    lower.includes('drink') ||
    lower.includes('líquido') ||
    lower.includes('liquid') ||
    lower.includes('café') ||
    lower.includes('coffee') ||
    lower.includes('tea') ||
    lower.includes('bubble') ||
    lower.includes('helado') ||
    lower.includes('ice cream')
  ) {
    labels.push('LIQUID');
  }

  if (lower.includes('macro') || lower.includes('textura') || lower.includes('texture')) {
    labels.push('MACRO');
  }

  if (brief.productMode === 'named_reference') labels.push('RISK');

  return getDefaultLegendIcons(labels);
}

/**
 * Identifies risk flags based on brief content.
 */
function identifyRiskFlags(brief: StoryboardBrief): RiskFlag[] {
  const flags: RiskFlag[] = [];
  const lower = brief.topic.toLowerCase();

  if (brief.productMode === 'named_reference' && !brief.productName) {
    flags.push({
      severity: 'warning',
      code: 'RISK_NO_PRODUCT_NAME',
      message: 'named_reference mode but no productName provided. Generation may default to generic product.',
    });
  }

  const hasLiquidContent =
    lower.includes('helado') ||
    lower.includes('ice cream') ||
    lower.includes('bebida') ||
    lower.includes('drink') ||
    lower.includes('café') ||
    lower.includes('coffee') ||
    lower.includes('tea') ||
    lower.includes('bubble') ||
    lower.includes('liquid') ||
    lower.includes('líquido') ||
    lower.includes('tilted') ||
    lower.includes('inclinado') ||
    lower.includes('pour') ||
    lower.includes('verter');

  if (hasLiquidContent) {
    flags.push({
      severity: 'info',
      code: 'RISK_LIQUID_TILT',
      message: 'Brief contains liquid/frozen content. Gravity-level surface and physics rules will be enforced.',
    });
  }

  if (brief.character?.handSize === 'small_female_hand_160cm') {
    flags.push({
      severity: 'info',
      code: 'RISK_SMALL_HAND_SCALE',
      message: 'Small female hand scale reference active. Product must not appear oversized.',
    });
  }

  if (
    brief.stylePreset === 'premium_3d_animation' ||
    (brief.customStyle && brief.customStyle.toLowerCase().includes('pixar'))
  ) {
    flags.push({
      severity: 'warning',
      code: 'RISK_IP_STUDIO_REF',
      message: 'Animated style detected. Ensure no direct copyright studio name reference in final prompt.',
    });
  }

  return flags;
}

/**
 * Determines if user decision is needed before proceeding.
 */
function needsDecision(brief: StoryboardBrief, forceAssumptions: boolean): boolean {
  if (forceAssumptions) return false;

  // Named reference without product name needs decision
  if (brief.productMode === 'named_reference' && !brief.productName) return true;

  return false;
}

/**
 * Main planner function.
 */
export function planNarrative(
  brief: StoryboardBrief,
  forceAssumptions: boolean,
): {
  plan: StoryboardPlan;
  needsUserDecision: boolean;
  recommendedNextTool: PlanStoryboardOutput['recommendedNextTool'];
} {
  const requiresDecision = needsDecision(brief, forceAssumptions);

  const assumptions: string[] = [];
  if (forceAssumptions) {
    if (brief.productMode === 'named_reference' && !brief.productName) {
      assumptions.push('No product name given — using generic placeholder.');
    }
    if (!brief.setting) {
      assumptions.push('No setting specified — assuming neutral lifestyle environment.');
    }
    if (!brief.character) {
      assumptions.push('No character specified — assuming hands-only interaction.');
    }
  }

  const openQuestions: string[] = [];
  if (!forceAssumptions) {
    if (brief.productMode === 'named_reference' && !brief.productName) {
      openQuestions.push('What is the product name? (needed to apply reference rules)');
    }
    if (!brief.setting) {
      openQuestions.push('What is the desired setting/environment?');
    }
  }

  const plan: StoryboardPlan = {
    title: brief.topic.slice(0, 60).toUpperCase().replace(/[^A-Z0-9 &]/g, '').trim() || 'PRODUCT CAMPAIGN',
    subtitle: `${brief.stylePreset} — ${brief.targetFormat} — ${brief.durationSec}s`,
    narrativeArc: buildNarrativeArc(brief),
    stylePreset: brief.stylePreset,
    character: brief.character ?? null,
    setting: brief.setting ?? 'Neutral lifestyle environment',
    productHandling:
      brief.productMode === 'named_reference'
        ? `Named reference: use [REFERENCE IMAGE OF ${brief.productName ?? 'PRODUCT'}]`
        : brief.productMode === 'generic'
          ? 'Generic product — describe visually without inventing claims'
          : 'No product — context/lifestyle only',
    legendIcons: determineLegendIcons(brief),
    frameFlow: buildFrameFlow(brief),
    assumptions,
    openQuestions,
    riskFlags: identifyRiskFlags(brief),
  };

  const recommendedNextTool: PlanStoryboardOutput['recommendedNextTool'] =
    requiresDecision ? 'ask_user' : 'build_frame_breakdown';

  return { plan, needsUserDecision: requiresDecision, recommendedNextTool };
}
