import { describe, it, expect } from 'vitest';
import { normalizeBrief } from '../engine/brief-normalizer.js';
import { planNarrative } from '../engine/narrative-planner.js';
import { buildFrames } from '../engine/frame-builder.js';
import { compileContactSheetPrompt, buildCampaignPack } from '../engine/prompt-compiler.js';
import { runQA } from '../engine/qa-engine.js';
import { compileVideoPrompt } from '../engine/video-compiler.js';
import { adaptForProvider } from '../engine/provider-adapter.js';

function buildPipeline(rawBrief: string) {
  const brief = normalizeBrief(rawBrief);
  const { plan } = planNarrative(brief, true);
  const { frames } = buildFrames(plan, brief, brief.frameCount, brief.durationSec, true, true);
  return { brief, plan, frames };
}

describe('compileContactSheetPrompt', () => {
  it('produces a non-empty prompt with layout, style, frames, and negative sections', () => {
    const { brief, plan, frames } = buildPipeline('Ice cream chimney cake product, named reference NamedIceCream');
    brief.productMode = 'named_reference';
    brief.productName = 'NamedIceCream';

    const { prompt, structured, warnings } = compileContactSheetPrompt(
      brief, plan, frames, 'realistic_ugc_ad', undefined, 'json_and_prompt', 'generic',
    );

    expect(prompt).toContain('LAYOUT');
    expect(prompt).toContain('STYLE');
    expect(prompt).toContain('FRAMES');
    expect(prompt).toContain('NEGATIVE');
    expect(structured.id).toMatch(/^pkg_\d{8}_/);
    expect(structured.frames).toHaveLength(10);
    expect(warnings).toEqual(expect.any(Array));
  });

  it('includes [REFERENCE IMAGE OF X] for named_reference mode', () => {
    const { brief, plan, frames } = buildPipeline('Bottle drink named reference AquaTest, product');
    brief.productMode = 'named_reference';
    brief.productName = 'AquaTest';

    const { prompt } = compileContactSheetPrompt(
      brief, plan, frames, 'cinematic_product_ad', undefined, 'json_and_prompt', 'generic',
    );

    expect(prompt).toContain('[REFERENCE IMAGE OF AquaTest]');
  });

  it('midjourney provider produces compact prompt with --ar flag', () => {
    const { brief, plan, frames } = buildPipeline('Product ad');
    brief.targetFormat = 'vertical_9_16';

    const { prompt } = compileContactSheetPrompt(
      brief, plan, frames, 'realistic_ugc_ad', undefined, 'json_and_prompt', 'midjourney',
    );

    expect(prompt).toContain('--ar 9:16');
  });

  it('package passes QA when assembled from clean pipeline', () => {
    const { brief, plan, frames } = buildPipeline('Skincare claymation product ad');

    const { structured } = compileContactSheetPrompt(
      brief, plan, frames, 'claymation', undefined, 'json_and_prompt', 'generic',
    );

    const qa = runQA(structured, 'strict');
    expect(qa.passed).toBe(true);
    expect(qa.errors).toHaveLength(0);
  });
});

describe('compileVideoPrompt (seedance)', () => {
  it('produces 10-shot seedance prompt for default 15s storyboard', () => {
    const { brief, plan, frames } = buildPipeline('Ice cream product ad');
    const { structured } = compileContactSheetPrompt(
      brief, plan, frames, brief.stylePreset, undefined, 'json_and_prompt', 'generic',
    );

    const { videoPrompt, shotList } = compileVideoPrompt(
      structured, 'seedance', 'no_music_environment_only', 'strict', 'no_text',
    );

    expect(shotList).toHaveLength(10);
    const shotMatches = videoPrompt.match(/SHOT \d+/g) ?? [];
    expect(shotMatches).toHaveLength(10);
    expect(videoPrompt).toContain('AUDIO');
    expect(videoPrompt).toContain('CONTINUITY');
  });
});

describe('adaptForProvider', () => {
  it('midjourney adapter adds --ar flag and uses compact format', () => {
    const { brief, plan, frames } = buildPipeline('Product ad');
    const { structured } = compileContactSheetPrompt(
      brief, plan, frames, brief.stylePreset, undefined, 'json_and_prompt', 'generic',
    );

    const result = adaptForProvider(structured, 'midjourney', true, true);
    expect(result.prompt).toContain('--ar');
    expect(result.provider).toBe('midjourney');
  });

  it('gpt_image adapter weaves negatives into prompt body', () => {
    const { brief, plan, frames } = buildPipeline('Product ad');
    const { structured } = compileContactSheetPrompt(
      brief, plan, frames, brief.stylePreset, undefined, 'json_and_prompt', 'generic',
    );

    const result = adaptForProvider(structured, 'gpt_image', true, true);
    expect(result.prompt).toContain('AVOID:');
    expect(result.warnings.some((w) => w.toLowerCase().includes('negative'))).toBe(true);
  });
});

describe('buildCampaignPack', () => {
  it('produces multiple variants with QA summary', () => {
    const pack = buildCampaignPack(
      'Ice cream chimney cake product campaign',
      ['contact_sheet', 'video_prompt', 'qa_report'],
      2,
      ['generic'],
    );

    expect(pack.variants).toHaveLength(2);
    expect(pack.qaSummary.passed).toBeDefined();
    expect(pack.handoffMarkdown).toContain('Campaign Prompt Pack');
  });
});
