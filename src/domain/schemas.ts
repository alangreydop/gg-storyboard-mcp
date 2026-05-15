/**
 * Zod schemas for all tool inputs and domain objects.
 * No z.any() — every field is explicitly typed.
 */

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Primitive enums
// ---------------------------------------------------------------------------

export const StylePresetIdSchema = z.enum([
  'premium_3d_animation',
  'claymation',
  'realistic_ugc_ad',
  'pov_style_ad',
  'cinematic_product_ad',
  'editorial_tabletop',
  'handheld_food_docu',
  'macro_texture_premium',
] as const);

export const ProviderAdapterIdSchema = z.enum([
  'generic',
  'gpt_image',
  'midjourney',
  'recraft',
  'nano_banana',
  'seedance',
  'kling',
  'runway',
  'veo',
] as const);

export const TargetFormatSchema = z.enum([
  'landscape_16_9',
  'vertical_9_16',
  'square_1_1',
  'contact_sheet_16_9',
]);

export const PlatformSchema = z.enum([
  'instagram_reels',
  'tiktok',
  'youtube_shorts',
  'web',
  'ads',
  'internal_previs',
]);

export const OperatorLanguageSchema = z.enum(['es', 'en']);
export const SheetLanguageSchema = z.enum(['en', 'es']);

// ---------------------------------------------------------------------------
// Supporting schemas
// ---------------------------------------------------------------------------

export const CharacterSpecSchema = z.object({
  description: z.string().min(1),
  handSize: z
    .enum(['small_female_hand_160cm', 'average_adult_hand', 'custom'])
    .optional(),
  customHandDescription: z.string().optional(),
  age: z.string().optional(),
  gender: z.string().optional(),
  visible: z.enum(['none', 'hands_only', 'partial', 'full']),
});

export const ProductReferencePolicySchema = z.object({
  usePlaceholder: z.boolean(),
  placeholderLabel: z.string().optional(),
  preservePackagingGeometry: z.boolean(),
  preserveLabelHierarchy: z.boolean(),
  preserveColorBlocking: z.boolean(),
  avoidInventedClaims: z.boolean(),
  allowGenericSubstitution: z.boolean(),
  scaleCritical: z.boolean(),
  handScaleReference: z
    .enum(['small_female_hand_160cm', 'average_adult_hand', 'custom'])
    .optional(),
});

export const StoryboardBriefSchema = z.object({
  topic: z.string().min(1),
  productMode: z.enum(['none', 'generic', 'named_reference']),
  productName: z.string().optional(),
  productReferencePolicy: ProductReferencePolicySchema.optional(),
  targetFormat: TargetFormatSchema.default('contact_sheet_16_9'),
  durationSec: z.number().int().positive().default(15),
  frameCount: z.number().int().min(1).max(30).default(10),
  stylePreset: z.union([StylePresetIdSchema, z.literal('custom')]).default('realistic_ugc_ad'),
  customStyle: z.string().optional(),
  audience: z.string().optional(),
  platform: PlatformSchema.optional(),
  setting: z.string().optional(),
  character: CharacterSpecSchema.optional(),
  cameraLanguage: z.string().optional(),
  lighting: z.string().optional(),
  brandProfileId: z.string().optional(),
  mustInclude: z.array(z.string()).optional(),
  mustAvoid: z.array(z.string()).optional(),
  operatorLanguage: OperatorLanguageSchema.default('es'),
  sheetLanguage: SheetLanguageSchema.default('en'),
});

export const RiskFlagSchema = z.object({
  severity: z.enum(['error', 'warning', 'info']),
  code: z.string(),
  message: z.string(),
  frameIndex: z.number().int().optional(),
});

export const LegendIconSchema = z.object({
  symbol: z.string(),
  label: z.string(),
  description: z.string(),
});

export const FrameSpecSchema = z.object({
  index: z.number().int().min(1),
  label: z.string().min(1),
  durationSec: z.number().positive(),
  caption: z.string().min(1),
  iconRefs: z.array(z.string()),
  shotType: z.enum(['wide', 'medium', 'close_up', 'macro', 'pov', 'top_down', 'hero']),
  subject: z.string().min(1),
  action: z.string().min(1),
  composition: z.string().min(1),
  camera: z.string().min(1),
  lighting: z.string().min(1),
  productPresence: z.enum(['none', 'background', 'held', 'hero', 'detail']),
  physicsNotes: z.array(z.string()).optional(),
  continuityNotes: z.array(z.string()).optional(),
  negativeInstructions: z.array(z.string()).optional(),
});

export const StoryboardPlanSchema = z.object({
  title: z.string().min(1),
  subtitle: z.string(),
  narrativeArc: z.string().min(1),
  stylePreset: z.union([StylePresetIdSchema, z.literal('custom')]),
  character: CharacterSpecSchema.nullable(),
  setting: z.string().min(1),
  productHandling: z.string().min(1),
  legendIcons: z.array(LegendIconSchema),
  frameFlow: z.array(z.string()),
  assumptions: z.array(z.string()),
  openQuestions: z.array(z.string()),
  riskFlags: z.array(RiskFlagSchema),
});

export const QAItemSchema = z.object({
  severity: z.enum(['error', 'warning', 'suggestion']),
  category: z.enum(['structure', 'product', 'physics', 'visual', 'ip_safety', 'provider']),
  code: z.string(),
  message: z.string(),
  frameIndex: z.number().int().optional(),
  fix: z.string().optional(),
});

export const QAReportSchema = z.object({
  passed: z.boolean(),
  score: z.number().int().min(0).max(100),
  errors: z.array(QAItemSchema),
  warnings: z.array(QAItemSchema),
  suggestions: z.array(QAItemSchema),
  fixedPrompt: z.string().optional(),
});

export const PromptPackageSchema = z.object({
  id: z.string(),
  brief: StoryboardBriefSchema,
  plan: StoryboardPlanSchema,
  frames: z.array(FrameSpecSchema),
  contactSheetPrompt: z.string(),
  videoPrompt: z.string().optional(),
  providerAdapter: ProviderAdapterIdSchema.optional(),
  qaReport: QAReportSchema,
  usageNotes: z.array(z.string()),
  createdAt: z.string(),
});

// ---------------------------------------------------------------------------
// Tool input schemas
// ---------------------------------------------------------------------------

export const PlanStoryboardInputSchema = z.object({
  brief: z.string().min(1).describe('Raw user brief in Spanish or English'),
  defaults: z
    .object({
      durationSec: z.number().int().positive().default(15),
      frameCount: z.number().int().min(1).max(30).default(10),
      targetFormat: TargetFormatSchema.default('contact_sheet_16_9'),
      operatorLanguage: OperatorLanguageSchema.default('es'),
      sheetLanguage: SheetLanguageSchema.default('en'),
    })
    .optional(),
  forceAssumptions: z.boolean().default(false),
});

export const BuildFrameBreakdownInputSchema = z.object({
  plan: StoryboardPlanSchema,
  brief: StoryboardBriefSchema,
  frameCount: z.number().int().min(1).max(30).default(10),
  durationSec: z.number().int().positive().default(15),
  enforceProductPhysics: z.boolean().default(true),
  enforceShotVariety: z.boolean().default(true),
});

export const CompileContactSheetPromptInputSchema = z.object({
  brief: StoryboardBriefSchema,
  plan: StoryboardPlanSchema,
  frames: z.array(FrameSpecSchema).min(1),
  stylePresetId: z.union([StylePresetIdSchema, z.literal('custom')]),
  customStylePhrasing: z.string().optional(),
  outputMode: z.enum(['markdown_prompt', 'json_and_prompt']).default('json_and_prompt'),
  providerAdapter: ProviderAdapterIdSchema.default('generic'),
});

export const CompileVideoPromptInputSchema = z.object({
  promptPackage: PromptPackageSchema,
  provider: z.enum(['seedance', 'kling', 'runway', 'veo', 'generic_video']).default('seedance'),
  audioPolicy: z
    .enum(['no_music_environment_only', 'music_allowed', 'silent'])
    .default('no_music_environment_only'),
  cameraContinuity: z.enum(['strict', 'natural', 'loose']).default('strict'),
  textOverlayPolicy: z
    .enum(['no_text', 'minimal_text', 'match_storyboard'])
    .default('no_text'),
});

export const QaStoryboardPackageInputSchema = z.object({
  promptPackage: PromptPackageSchema,
  strictness: z.enum(['normal', 'strict', 'client_delivery']).default('strict'),
});

export const AdaptPromptForProviderInputSchema = z.object({
  promptPackage: PromptPackageSchema,
  provider: ProviderAdapterIdSchema,
  preserveStructure: z.boolean().default(true),
  includeNegativePrompt: z.boolean().default(true),
});

export const CreateCampaignPromptPackInputSchema = z.object({
  brief: z.string().min(1).describe('Raw product campaign brief'),
  deliverables: z
    .array(
      z.enum([
        'contact_sheet',
        'video_prompt',
        'hero_image_prompt',
        'ugc_variant_prompts',
        'product_detail_prompts',
        'qa_report',
      ])
    )
    .default(['contact_sheet', 'video_prompt', 'qa_report']),
  variantCount: z.number().int().min(1).max(12).default(3),
  providerTargets: z.array(ProviderAdapterIdSchema).default(['generic']),
});

export const ListStylePresetsInputSchema = z.object({
  filter: z
    .enum(['all', 'tenframe_inspired', 'gg_specific'])
    .default('all')
    .optional(),
});

export const GetResourceDocInputSchema = z.object({
  resourceId: z.enum([
    'storyboard_anatomy',
    'product_physics_rules',
    'style_presets',
    'provider_adapters',
    'qa_checklist',
    'brand_memory_rules',
  ]),
});
