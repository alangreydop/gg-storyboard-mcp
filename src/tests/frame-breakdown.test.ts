import { describe, it, expect } from 'vitest';
import { normalizeBrief } from '../engine/brief-normalizer.js';
import { planNarrative } from '../engine/narrative-planner.js';
import { buildFrames } from '../engine/frame-builder.js';

describe('buildFrames', () => {
  it('produces exactly N frames with correct duration each', () => {
    const brief = normalizeBrief('Ice cream product ad, vertical Reels');
    const { plan } = planNarrative(brief, true);
    const { frames } = buildFrames(plan, brief, 10, 15, true, true);

    expect(frames).toHaveLength(10);
    for (const f of frames) {
      expect(f.durationSec).toBeCloseTo(1.5, 5);
    }
  });

  it('respects non-default frame count (6 frames)', () => {
    const brief = normalizeBrief('Short product ad', { frameCount: 6, durationSec: 12 });
    const { plan } = planNarrative(brief, true);
    const { frames } = buildFrames(plan, brief, 6, 12, true, true);

    expect(frames).toHaveLength(6);
    for (const f of frames) {
      expect(f.durationSec).toBeCloseTo(2.0, 5);
    }
  });

  it('produces shot variety (≥3 distinct shot types)', () => {
    const brief = normalizeBrief('Ice cream product ad');
    const { plan } = planNarrative(brief, true);
    const { frames } = buildFrames(plan, brief, 10, 15, true, true);

    const shotTypes = new Set(frames.map((f) => f.shotType));
    expect(shotTypes.size).toBeGreaterThanOrEqual(3);
  });

  it('includes at least one hero/held product frame when product present', () => {
    const brief = normalizeBrief('Ice cream product ad with named reference', { });
    const { plan } = planNarrative(brief, true);
    const { frames } = buildFrames(plan, brief, 10, 15, true, true);

    const heroFrames = frames.filter(
      (f) => f.productPresence === 'hero' || f.productPresence === 'held',
    );
    expect(heroFrames.length).toBeGreaterThanOrEqual(2);
  });

  it('applies liquid physics notes for ice cream brief', () => {
    const brief = normalizeBrief('Ice cream chimney cake product ad');
    const { plan } = planNarrative(brief, true);
    const { frames } = buildFrames(plan, brief, 10, 15, true, true);

    const hasLiquidNotes = frames.some(
      (f) => f.physicsNotes?.some((n) => n.toLowerCase().includes('gravity')),
    );
    expect(hasLiquidNotes).toBe(true);
  });

  it('applies small female hand scale constraint when set', () => {
    const brief = normalizeBrief('Ice cream product, female hand');
    brief.character = {
      description: 'small female hand 160cm',
      handSize: 'small_female_hand_160cm',
      visible: 'hands_only',
    };
    const { plan } = planNarrative(brief, true);
    const { frames } = buildFrames(plan, brief, 10, 15, true, true);

    const hasScaleNote = frames.some(
      (f) => f.physicsNotes?.some((n) => /160cm|small.*hand|female hand/i.test(n)),
    );
    expect(hasScaleNote).toBe(true);
  });

  it('sets productPresence: none when productMode is none', () => {
    const brief = normalizeBrief('Abstract lifestyle no product');
    const { plan } = planNarrative(brief, true);
    const { frames } = buildFrames(plan, brief, 10, 15, true, true);

    for (const f of frames) {
      expect(f.productPresence).toBe('none');
    }
  });

  it('shot mix counts add up to frame count', () => {
    const brief = normalizeBrief('Product ad');
    const { plan } = planNarrative(brief, true);
    const { frames, shotMix } = buildFrames(plan, brief, 10, 15, true, true);

    const total =
      shotMix.wide + shotMix.medium + shotMix.closeUp + shotMix.macro +
      shotMix.hero + shotMix.pov + shotMix.topDown;
    expect(total).toBe(frames.length);
  });
});
