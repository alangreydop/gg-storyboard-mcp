import { describe, it, expect } from 'vitest';
import { normalizeBrief } from '../engine/brief-normalizer.js';
import { planNarrative } from '../engine/narrative-planner.js';

describe('normalizeBrief', () => {
  it('detects vertical format for Reels brief', () => {
    const brief = normalizeBrief(
      'Helado tipo chimney cake, estilo UGC realista, 15 segundos, formato vertical para Reels.',
    );
    expect(brief.targetFormat).toBe('vertical_9_16');
    expect(brief.platform).toBe('instagram_reels');
  });

  it('detects realistic_ugc_ad style from brief', () => {
    const brief = normalizeBrief('Producto UGC para TikTok, estilo natural.');
    expect(brief.stylePreset).toBe('realistic_ugc_ad');
  });

  it('detects named_reference mode from brief', () => {
    const brief = normalizeBrief('Campaña con referencia de producto real, packaging presente.');
    expect(brief.productMode).toBe('named_reference');
  });

  it('defaults to 15s / 10 frames / contact_sheet_16_9 when nothing specified', () => {
    const brief = normalizeBrief('A nice product ad.');
    expect(brief.durationSec).toBe(15);
    expect(brief.frameCount).toBe(10);
    expect(brief.targetFormat).toBe('contact_sheet_16_9');
  });

  it('respects explicit defaults override', () => {
    const brief = normalizeBrief('Short ad', { durationSec: 30, frameCount: 6 });
    expect(brief.durationSec).toBe(30);
    expect(brief.frameCount).toBe(6);
  });
});

describe('planNarrative', () => {
  it('produces a plan with title, arc, and frame flow', () => {
    const brief = normalizeBrief('Chimney cake ice cream product campaign for Reels.');
    const { plan, needsUserDecision, recommendedNextTool } = planNarrative(brief, true);

    expect(plan.title).toBeTruthy();
    expect(plan.narrativeArc).toBeTruthy();
    expect(plan.frameFlow).toHaveLength(10);
    expect(needsUserDecision).toBe(false);
    expect(recommendedNextTool).toBe('build_frame_breakdown');
  });

  it('returns needsUserDecision when named_reference has no product name', () => {
    const brief = normalizeBrief('Campaña con referencia de producto real.');
    const { needsUserDecision } = planNarrative(brief, false);
    expect(needsUserDecision).toBe(true);
  });

  it('forceAssumptions skips user decision', () => {
    const brief = normalizeBrief('Campaña con referencia de producto real.');
    const { needsUserDecision } = planNarrative(brief, true);
    expect(needsUserDecision).toBe(false);
  });

  it('includes liquid risk flag for ice cream brief', () => {
    const brief = normalizeBrief('Ice cream chimney cake product.');
    const { plan } = planNarrative(brief, true);
    // Should have at least one risk flag about liquid
    const hasLiquidFlag = plan.riskFlags.some(
      (r) => r.code === 'RISK_LIQUID_TILT',
    );
    expect(hasLiquidFlag).toBe(true);
  });
});
