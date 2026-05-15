/**
 * Core domain types for StoryboardMCP.
 * These are pure TypeScript interfaces — no Zod here.
 * Runtime validation lives in schemas.ts.
 */

import type { StylePresetId, ProviderAdapterId } from './ids.js';

// ---------------------------------------------------------------------------
// Supporting types
// ---------------------------------------------------------------------------

export interface CharacterSpec {
  description: string;
  handSize?: 'small_female_hand_160cm' | 'average_adult_hand' | 'custom';
  customHandDescription?: string;
  age?: string;
  gender?: string;
  visible: 'none' | 'hands_only' | 'partial' | 'full';
}

export interface LegendIcon {
  symbol: string; // e.g. "🎬", "📦", "👁️"
  label: string;
  description: string;
}

export interface RiskFlag {
  severity: 'error' | 'warning' | 'info';
  code: string;
  message: string;
  frameIndex?: number;
}

export interface QAItem {
  severity: 'error' | 'warning' | 'suggestion';
  category: 'structure' | 'product' | 'physics' | 'visual' | 'ip_safety' | 'provider';
  code: string;
  message: string;
  frameIndex?: number;
  fix?: string;
}

// ---------------------------------------------------------------------------
// Core domain objects
// ---------------------------------------------------------------------------

export interface ProductReferencePolicy {
  usePlaceholder: boolean;
  placeholderLabel?: string;
  preservePackagingGeometry: boolean;
  preserveLabelHierarchy: boolean;
  preserveColorBlocking: boolean;
  avoidInventedClaims: boolean;
  allowGenericSubstitution: boolean;
  scaleCritical: boolean;
  handScaleReference?: 'small_female_hand_160cm' | 'average_adult_hand' | 'custom';
}

export interface StoryboardBrief {
  topic: string;
  productMode: 'none' | 'generic' | 'named_reference';
  productName?: string;
  productReferencePolicy?: ProductReferencePolicy;
  targetFormat: 'landscape_16_9' | 'vertical_9_16' | 'square_1_1' | 'contact_sheet_16_9';
  durationSec: number;
  frameCount: number;
  stylePreset: StylePresetId | 'custom';
  customStyle?: string;
  audience?: string;
  platform?: 'instagram_reels' | 'tiktok' | 'youtube_shorts' | 'web' | 'ads' | 'internal_previs';
  setting?: string;
  character?: CharacterSpec;
  cameraLanguage?: string;
  lighting?: string;
  brandProfileId?: string;
  mustInclude?: string[];
  mustAvoid?: string[];
  operatorLanguage: 'es' | 'en';
  sheetLanguage: 'en' | 'es';
}

export interface FrameSpec {
  index: number;
  label: string;
  durationSec: number;
  caption: string;
  iconRefs: string[];
  shotType: 'wide' | 'medium' | 'close_up' | 'macro' | 'pov' | 'top_down' | 'hero';
  subject: string;
  action: string;
  composition: string;
  camera: string;
  lighting: string;
  productPresence: 'none' | 'background' | 'held' | 'hero' | 'detail';
  physicsNotes?: string[];
  continuityNotes?: string[];
  negativeInstructions?: string[];
}

export interface StoryboardPlan {
  title: string;
  subtitle: string;
  narrativeArc: string;
  stylePreset: StylePresetId | 'custom';
  character: CharacterSpec | null;
  setting: string;
  productHandling: string;
  legendIcons: LegendIcon[];
  frameFlow: string[];
  assumptions: string[];
  openQuestions: string[];
  riskFlags: RiskFlag[];
}

export interface QAReport {
  passed: boolean;
  score: number; // 0–100
  errors: QAItem[];
  warnings: QAItem[];
  suggestions: QAItem[];
  fixedPrompt?: string;
}

export interface PromptPackage {
  id: string;
  brief: StoryboardBrief;
  plan: StoryboardPlan;
  frames: FrameSpec[];
  contactSheetPrompt: string;
  videoPrompt?: string;
  providerAdapter?: ProviderAdapterId;
  qaReport: QAReport;
  usageNotes: string[];
  createdAt: string;
}

export interface CampaignPromptPack {
  masterBrief: StoryboardBrief;
  deliverables: Record<string, unknown>;
  variants: PromptPackage[];
  qaSummary: QAReport;
  handoffMarkdown: string;
}

// ---------------------------------------------------------------------------
// Preset types
// ---------------------------------------------------------------------------

export interface StylePreset {
  id: StylePresetId;
  name: string;
  useWhen: string[];
  avoidWhen: string[];
  visualPhrasing: string;
  cameraPhrasing: string;
  lightingPhrasing: string;
  negativePhrasing: string[];
  copyrightSafeRewrite?: string;
}

export interface ProviderAdapter {
  id: ProviderAdapterId;
  name: string;
  supportsNegativePrompt: boolean;
  supportsImageReference: boolean;
  supportsStructuredJson: boolean;
  preferredPromptLength: 'short' | 'medium' | 'long';
  strengths: string[];
  weaknesses: string[];
  rewriteRules: string[];
}

// ---------------------------------------------------------------------------
// Tool output envelopes
// ---------------------------------------------------------------------------

export interface ToolResult<T> {
  ok: boolean;
  kind: string;
  version: '0.1.0';
  data: T;
  markdown: string;
}

export interface PlanStoryboardOutput {
  plan: StoryboardPlan;
  needsUserDecision: boolean;
  recommendedNextTool: 'build_frame_breakdown' | 'ask_user' | 'build_prompt_package';
}

export interface BuildFrameBreakdownOutput {
  frames: FrameSpec[];
  shotMix: {
    wide: number;
    medium: number;
    closeUp: number;
    macro: number;
    hero: number;
    pov: number;
    topDown: number;
  };
  continuityMap: string[];
  riskFlags: RiskFlag[];
}

export interface CompileContactSheetPromptOutput {
  prompt: string;
  structured: PromptPackage;
  warnings: string[];
}

export interface CompileVideoPromptOutput {
  provider: ProviderAdapterId;
  videoPrompt: string;
  shotList: FrameSpec[];
  negativeInstructions: string[];
  continuityRules: string[];
}

export interface AdaptPromptForProviderOutput {
  provider: ProviderAdapterId;
  prompt: string;
  negativePrompt?: string;
  parameters?: Record<string, unknown>;
  warnings: string[];
}

export interface StylePresetListOutput {
  presets: StylePreset[];
}

export interface GetResourceDocOutput {
  resourceId: string;
  title: string;
  content: string;
  version: string;
}
