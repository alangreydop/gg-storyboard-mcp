/**
 * Prompt compiler — assembles the final contact sheet prompt.
 * Also implements the campaign pack orchestration (calls engine layer directly).
 */

import type {
  StoryboardBrief,
  StoryboardPlan,
  FrameSpec,
  PromptPackage,
  CompileContactSheetPromptOutput,
  CampaignPromptPack,
  QAReport,
} from '../domain/types.js';
import type { StylePresetId, ProviderAdapterId } from '../domain/ids.js';
import { getStylePreset } from '../presets/styles.js';
import { getLayoutForFormat } from '../presets/layouts.js';
import { generatePackageId } from '../domain/ids.js';
import { EMPTY_QA_REPORT, VERSION } from '../domain/defaults.js';
import { normalizeBrief } from './brief-normalizer.js';
import { planNarrative } from './narrative-planner.js';
import { buildFrames } from './frame-builder.js';
import { runQA } from './qa-engine.js';

// ---------------------------------------------------------------------------
// Contact sheet prompt assembly
// ---------------------------------------------------------------------------

function buildStyleBlock(
  stylePresetId: StylePresetId | 'custom',
  customPhrasing?: string,
): string {
  if (stylePresetId === 'custom') {
    return customPhrasing ?? 'Custom visual style as described in the brief.';
  }

  const preset = getStylePreset(stylePresetId);
  if (!preset) return 'Realistic commercial photography style.';

  return [
    preset.visualPhrasing,
    preset.cameraPhrasing,
    preset.lightingPhrasing,
  ].join(' ');
}

function buildNegativeBlock(
  stylePresetId: StylePresetId | 'custom',
  frames: FrameSpec[],
  brief: StoryboardBrief,
): string {
  const negatives = new Set<string>();

  // From style preset
  if (stylePresetId !== 'custom') {
    const preset = getStylePreset(stylePresetId);
    if (preset) {
      preset.negativePhrasing.forEach((n) => negatives.add(n));
    }
  }

  // From frames
  for (const frame of frames) {
    if (frame.negativeInstructions) {
      frame.negativeInstructions.forEach((n) => negatives.add(n));
    }
  }

  // Universal negatives
  negatives.add('No watermarks.');
  negatives.add('No borders or outer frame on the entire image.');
  negatives.add('No extra text beyond what is specified in frame captions.');

  if (brief.productMode === 'named_reference') {
    negatives.add('No invented product claims or certifications.');
    negatives.add('No distorted packaging geometry.');
  }

  return Array.from(negatives).join('\n');
}

function buildLayoutBlock(brief: StoryboardBrief): string {
  const layout = getLayoutForFormat(brief.targetFormat);
  return layout.promptFragment;
}

function buildFramesBlock(
  frames: FrameSpec[],
  brief: StoryboardBrief,
  providerAdapter: ProviderAdapterId,
): string {
  const lines: string[] = [];
  const productRef =
    brief.productMode === 'named_reference'
      ? `[REFERENCE IMAGE OF ${brief.productName ?? 'PRODUCT'}]`
      : brief.productMode === 'generic'
        ? 'the product'
        : null;

  for (const frame of frames) {
    const start = ((frame.index - 1) * frame.durationSec).toFixed(1);
    const end = (frame.index * frame.durationSec).toFixed(1);

    let frameText = `FRAME ${frame.index} (${start}s–${end}s) — ${frame.label}`;
    frameText += `\nShot: ${frame.shotType} | Product: ${frame.productPresence}`;
    frameText += `\nCaption: "${frame.caption}"`;
    frameText += `\nSubject: ${frame.subject}`;
    frameText += `\nAction: ${frame.action}`;
    frameText += `\nComposition: ${frame.composition}`;
    frameText += `\nCamera: ${frame.camera}`;
    frameText += `\nLighting: ${frame.lighting}`;

    if (productRef && frame.productPresence !== 'none') {
      frameText += `\nProduct reference: ${productRef}`;
    }

    if (frame.physicsNotes && frame.physicsNotes.length > 0) {
      frameText += `\nPhysics: ${frame.physicsNotes.join(' ')}`;
    }

    lines.push(frameText);
  }

  if (providerAdapter === 'midjourney') {
    // Compact format for Midjourney
    return frames
      .map(
        (f) =>
          `F${f.index}: ${f.caption} | ${f.shotType} | ${f.subject} | ${f.action}`,
      )
      .join('\n');
  }

  return lines.join('\n\n');
}

function buildHeaderBlock(
  plan: StoryboardPlan,
  brief: StoryboardBrief,
): string {
  return [
    `TITLE: ${plan.title}`,
    `SUBTITLE: ${plan.subtitle}`,
    `DURATION: ${brief.durationSec}s / ${brief.frameCount} frames / ${brief.durationSec / brief.frameCount}s per frame`,
    `STYLE: ${brief.stylePreset}`,
    `FORMAT: ${brief.targetFormat}`,
    `LANGUAGE: Visible text in ${brief.sheetLanguage === 'en' ? 'English' : 'Spanish'}`,
  ].join('\n');
}

function buildLegendBlock(plan: StoryboardPlan, provider: ProviderAdapterId): string {
  const icons = plan.legendIcons.map((i) => `${i.symbol} ${i.label}: ${i.description}`).join('\n');
  return `LEGEND:\n${icons}\nPROVIDER TARGET: ${provider}`;
}

export function compileContactSheetPrompt(
  brief: StoryboardBrief,
  plan: StoryboardPlan,
  frames: FrameSpec[],
  stylePresetId: string,
  customStylePhrasing: string | undefined,
  _outputMode: 'markdown_prompt' | 'json_and_prompt',
  providerAdapter: ProviderAdapterId,
): CompileContactSheetPromptOutput {
  const presetId = stylePresetId as StylePresetId | 'custom';
  const layout = buildLayoutBlock(brief);
  const styleBlock = buildStyleBlock(presetId, customStylePhrasing);
  const header = buildHeaderBlock(plan, brief);
  const framesBlock = buildFramesBlock(frames, brief, providerAdapter);
  const negativeBlock = buildNegativeBlock(presetId, frames, brief);
  const legendBlock = buildLegendBlock(plan, providerAdapter);

  let prompt: string;

  if (providerAdapter === 'midjourney') {
    prompt = [
      layout,
      styleBlock,
      framesBlock,
      `--ar ${brief.targetFormat === 'vertical_9_16' ? '9:16' : brief.targetFormat === 'square_1_1' ? '1:1' : '16:9'}`,
      `--no ${negativeBlock.split('\n').slice(0, 5).map((n) => n.replace(/^No /i, '').replace(/\.$/, '')).join(', ')}`,
    ].join('\n\n');
  } else {
    prompt = [
      '=== G&G STORYBOARD CONTACT SHEET ===',
      '',
      header,
      '',
      '--- LAYOUT ---',
      layout,
      '',
      '--- STYLE ---',
      styleBlock,
      '',
      '--- FRAMES ---',
      framesBlock,
      '',
      '--- NEGATIVE ---',
      negativeBlock,
      '',
      '--- LEGEND ---',
      legendBlock,
    ].join('\n');
  }

  const packageId = generatePackageId(plan.title.slice(0, 20));

  const structured: PromptPackage = {
    id: packageId,
    brief,
    plan,
    frames,
    contactSheetPrompt: prompt,
    videoPrompt: undefined,
    providerAdapter,
    qaReport: EMPTY_QA_REPORT,
    usageNotes: [
      `Generated by gg-storyboard-mcp v${VERSION}`,
      `Provider target: ${providerAdapter}`,
      `Style: ${stylePresetId}`,
    ],
    createdAt: new Date().toISOString(),
  };

  const warnings: string[] = [];
  if (brief.productMode === 'named_reference' && !brief.productName) {
    warnings.push('No product name provided for named_reference mode. Using PRODUCT placeholder.');
  }

  return { prompt, structured, warnings };
}

// ---------------------------------------------------------------------------
// Campaign pack orchestration (engine layer — no MCP tool calls)
// ---------------------------------------------------------------------------

export function buildCampaignPack(
  rawBrief: string,
  deliverables: string[],
  variantCount: number,
  providerTargets: string[],
): CampaignPromptPack {
  const brief = normalizeBrief(rawBrief);
  const { plan } = planNarrative(brief, true);
  const { frames } = buildFrames(plan, brief, brief.frameCount, brief.durationSec, true, true);

  const variants: PromptPackage[] = [];
  const allWarnings: string[] = [];

  // Generate variants with first provider target
  const primaryProvider = (providerTargets[0] ?? 'generic') as ProviderAdapterId;

  for (let i = 0; i < Math.min(variantCount, 3); i++) {
    const { prompt, structured, warnings } = compileContactSheetPrompt(
      brief,
      plan,
      frames,
      brief.stylePreset,
      undefined,
      'json_and_prompt',
      primaryProvider,
    );
    allWarnings.push(...warnings);

    const qaReport = runQA(structured, 'strict');
    variants.push({
      ...structured,
      contactSheetPrompt: prompt,
      qaReport,
    });
  }

  const deliverableResults: Record<string, unknown> = {};

  if (deliverables.includes('contact_sheet')) {
    deliverableResults['contact_sheet'] = variants[0]?.contactSheetPrompt ?? '';
  }
  if (deliverables.includes('qa_report')) {
    deliverableResults['qa_report'] = variants[0]?.qaReport ?? EMPTY_QA_REPORT;
  }

  const qaSummary: QAReport = {
    passed: variants.every((v) => v.qaReport.passed),
    score: Math.round(variants.reduce((acc, v) => acc + v.qaReport.score, 0) / variants.length),
    errors: variants.flatMap((v) => v.qaReport.errors),
    warnings: variants.flatMap((v) => v.qaReport.warnings),
    suggestions: variants.flatMap((v) => v.qaReport.suggestions),
  };

  const handoffMarkdown = buildHandoffMarkdown(plan, variants, qaSummary, deliverables);

  return {
    masterBrief: brief,
    deliverables: deliverableResults,
    variants,
    qaSummary,
    handoffMarkdown,
  };
}

function buildHandoffMarkdown(
  plan: StoryboardPlan,
  variants: PromptPackage[],
  qaSummary: QAReport,
  deliverables: string[],
): string {
  const status = qaSummary.errors.length > 0 ? '🔴 BLOCKED' : qaSummary.warnings.length > 0 ? '🟡 WARN' : '🟢 PASS';

  const lines = [
    `# Campaign Prompt Pack — ${plan.title}`,
    '',
    `**QA:** ${status} | Score: ${qaSummary.score}/100`,
    `**Variants:** ${variants.length}`,
    `**Deliverables:** ${deliverables.join(', ')}`,
    '',
    '## Master Plan',
    plan.narrativeArc,
    '',
    '## Variants',
    ...variants.map((v, i) => `- Variant ${i + 1}: \`${v.id}\` — ${v.brief.stylePreset}`),
    '',
    qaSummary.errors.length > 0 ? `## ⚠️ Errors (${qaSummary.errors.length})` : '',
    ...qaSummary.errors.map((e) => `- [ERROR] ${e.code}: ${e.message}`),
  ];

  return lines.filter((l) => l !== '').join('\n');
}
