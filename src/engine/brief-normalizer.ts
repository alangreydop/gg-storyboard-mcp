/**
 * Brief normalizer — converts a raw text brief into a StoryboardBrief.
 * Applies defaults, detects product mode, and extracts key signals.
 */

import type { StoryboardBrief } from '../domain/types.js';
import { StoryboardBriefSchema } from '../domain/schemas.js';
import type { StylePresetId } from '../domain/ids.js';
import { STYLE_PRESET_IDS } from '../domain/ids.js';
import {
  DEFAULT_DURATION_SEC,
  DEFAULT_FRAME_COUNT,
  DEFAULT_PRODUCT_REFERENCE_POLICY,
} from '../domain/defaults.js';

interface BriefDefaults {
  durationSec?: number;
  frameCount?: number;
  targetFormat?: 'landscape_16_9' | 'vertical_9_16' | 'square_1_1' | 'contact_sheet_16_9';
  operatorLanguage?: 'es' | 'en';
  sheetLanguage?: 'en' | 'es';
}

/**
 * Detects product mode from raw brief text.
 */
function detectProductMode(
  briefText: string,
): 'none' | 'generic' | 'named_reference' {
  const lower = briefText.toLowerCase();

  // Signals for named reference
  const namedSignals = [
    'producto real', 'referencia', 'referencia de producto',
    'product reference', 'named product', 'mi producto', 'nuestro producto',
    'el producto',
  ];
  if (namedSignals.some((s) => lower.includes(s))) {
    return 'named_reference';
  }

  // Signals for no product
  const noProductSignals = [
    'sin producto', 'no product', 'abstract', 'lifestyle only', 'solo estilo',
  ];
  if (noProductSignals.some((s) => lower.includes(s))) {
    return 'none';
  }

  // Default: generic product present
  return 'generic';
}

/**
 * Detects best-fit style preset from brief text.
 * Returns null if no clear match.
 */
function detectStylePreset(briefText: string): StylePresetId | null {
  const lower = briefText.toLowerCase();

  const presetSignals: Record<StylePresetId, string[]> = {
    premium_3d_animation: ['3d', 'animación', 'animation', 'animated', '3d animado'],
    claymation: ['claymation', 'plastilina', 'clay', 'stop motion', 'stop-motion'],
    realistic_ugc_ad: ['ugc', 'reels', 'tiktok', 'user generated', 'realista', 'realistic'],
    pov_style_ad: ['pov', 'primera persona', 'first person', 'point of view'],
    cinematic_product_ad: ['cinematico', 'cinematic', 'premium', 'hero shot', 'studio'],
    editorial_tabletop: ['editorial', 'tabletop', 'mesa', 'ingredientes', 'ingredients', 'magazine'],
    handheld_food_docu: ['documental', 'documentary', 'cocina', 'kitchen', 'artesanal', 'artisan', 'obrador'],
    macro_texture_premium: ['macro', 'textura', 'texture', 'helado', 'ice cream', 'chocolate', 'crema'],
  };

  for (const [presetId, signals] of Object.entries(presetSignals)) {
    if (signals.some((s) => lower.includes(s))) {
      return presetId as StylePresetId;
    }
  }

  return null;
}

/**
 * Detects platform from brief text.
 */
function detectPlatform(
  briefText: string,
): StoryboardBrief['platform'] | undefined {
  const lower = briefText.toLowerCase();
  if (lower.includes('reels') || lower.includes('instagram')) return 'instagram_reels';
  if (lower.includes('tiktok')) return 'tiktok';
  if (lower.includes('youtube shorts') || lower.includes('youtube short')) return 'youtube_shorts';
  if (lower.includes('anuncio') || lower.includes('ad') || lower.includes('publicidad')) return 'ads';
  return undefined;
}

/**
 * Detects target format from brief text and platform.
 */
function detectTargetFormat(
  briefText: string,
  platform?: StoryboardBrief['platform'],
): StoryboardBrief['targetFormat'] {
  const lower = briefText.toLowerCase();

  if (lower.includes('vertical') || lower.includes('9:16') || lower.includes('portrait')) {
    return 'vertical_9_16';
  }
  if (lower.includes('square') || lower.includes('cuadrado') || lower.includes('1:1')) {
    return 'square_1_1';
  }
  if (platform === 'instagram_reels' || platform === 'tiktok' || platform === 'youtube_shorts') {
    return 'vertical_9_16';
  }

  return 'contact_sheet_16_9';
}

/**
 * Normalizes a raw brief string + optional defaults into a StoryboardBrief.
 */
export function normalizeBrief(
  rawBrief: string,
  defaults?: BriefDefaults,
): StoryboardBrief {
  const durationSec = defaults?.durationSec ?? DEFAULT_DURATION_SEC;
  const frameCount = defaults?.frameCount ?? DEFAULT_FRAME_COUNT;
  const operatorLanguage = defaults?.operatorLanguage ?? 'es';
  const sheetLanguage = defaults?.sheetLanguage ?? 'en';

  const productMode = detectProductMode(rawBrief);
  const stylePreset = detectStylePreset(rawBrief) ?? 'realistic_ugc_ad';
  const platform = detectPlatform(rawBrief);
  const targetFormat = defaults?.targetFormat ?? detectTargetFormat(rawBrief, platform);

  const raw = {
    topic: rawBrief.trim(),
    productMode,
    productReferencePolicy:
      productMode === 'named_reference' ? DEFAULT_PRODUCT_REFERENCE_POLICY : undefined,
    targetFormat,
    durationSec,
    frameCount,
    stylePreset,
    platform,
    operatorLanguage,
    sheetLanguage,
  };

  // Parse through schema to apply defaults and validate
  return StoryboardBriefSchema.parse(raw);
}
