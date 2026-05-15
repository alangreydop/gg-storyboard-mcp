import { describe, it, expect } from 'vitest';
import { runQA } from '../engine/qa-engine.js';
import brokenFixture from './fixtures/broken-prompt.json' assert { type: 'json' };
import type { PromptPackage } from '../domain/types.js';

describe('QA Engine — broken fixture', () => {
  const pkg = (brokenFixture as { package: PromptPackage }).package;

  it('fails QA for broken package', () => {
    const report = runQA(pkg, 'strict');
    expect(report.passed).toBe(false);
  });

  it('catches STR_FRAME_COUNT', () => {
    const report = runQA(pkg, 'strict');
    const codes = report.errors.map((e) => e.code);
    expect(codes).toContain('STR_FRAME_COUNT');
  });

  it('catches IP_DIRECT_STUDIO_REF (Pixar)', () => {
    const report = runQA(pkg, 'strict');
    const codes = report.errors.map((e) => e.code);
    expect(codes).toContain('IP_DIRECT_STUDIO_REF');
  });

  it('catches PROD_INVENTED_CLAIMS (award-winning/clinically)', () => {
    const report = runQA(pkg, 'strict');
    const codes = report.errors.map((e) => e.code);
    expect(codes).toContain('PROD_INVENTED_CLAIMS');
  });

  it('catches PROD_MISSING_REFERENCE for named_reference mode', () => {
    const report = runQA(pkg, 'strict');
    const codes = report.errors.map((e) => e.code);
    expect(codes).toContain('PROD_MISSING_REFERENCE');
  });

  it('score below 50 for heavily broken package', () => {
    const report = runQA(pkg, 'strict');
    expect(report.score).toBeLessThan(50);
  });
});

describe('QA Engine — passing package', () => {
  // Build a minimal passing package for sanity check
  const passingPkg: PromptPackage = {
    id: 'pkg_test_pass',
    brief: {
      topic: 'Skincare product ad',
      productMode: 'generic',
      targetFormat: 'contact_sheet_16_9',
      durationSec: 15,
      frameCount: 3,
      stylePreset: 'realistic_ugc_ad',
      operatorLanguage: 'en',
      sheetLanguage: 'en',
    },
    plan: {
      title: 'ICE CREAM AD',
      subtitle: 'Test',
      narrativeArc: 'Open → Hero → Close',
      stylePreset: 'realistic_ugc_ad',
      character: null,
      setting: 'Kitchen',
      productHandling: 'Generic product',
      legendIcons: [],
      frameFlow: ['F1: Open', 'F2: Hero', 'F3: Close'],
      assumptions: [],
      openQuestions: [],
      riskFlags: [],
    },
    frames: [
      {
        index: 1, label: 'OPENING WIDE', durationSec: 5, caption: 'Opening',
        iconRefs: [], shotType: 'wide', subject: 'Setting', action: 'Establish scene',
        composition: 'Wide shot', camera: 'Standard', lighting: 'Natural',
        productPresence: 'background',
      },
      {
        index: 2, label: 'HERO SHOT', durationSec: 5, caption: 'Hero',
        iconRefs: [], shotType: 'hero', subject: 'Product', action: 'Product hero',
        composition: 'Hero composition', camera: 'Standard', lighting: 'Studio',
        productPresence: 'hero',
      },
      {
        index: 3, label: 'CLOSING', durationSec: 5, caption: 'Close',
        iconRefs: [], shotType: 'medium', subject: 'Product close',
        action: 'Exit frame', composition: 'Centered', camera: 'Standard',
        lighting: 'Natural', productPresence: 'hero',
      },
    ],
    contactSheetPrompt: 'Single image showing a 10-frame storyboard contact sheet layout. 5 columns, 2 rows. 16:9 total aspect ratio. Product present. LAYOUT: grid.',
    qaReport: { passed: true, score: 100, errors: [], warnings: [], suggestions: [] },
    usageNotes: [],
    createdAt: new Date().toISOString(),
  };

  it('passes QA for valid minimal package', () => {
    const report = runQA(passingPkg, 'strict');
    expect(report.errors).toHaveLength(0);
    expect(report.passed).toBe(true);
  });

  it('score is 100 for no errors/warnings', () => {
    const report = runQA(passingPkg, 'normal');
    expect(report.score).toBe(100);
  });
});
