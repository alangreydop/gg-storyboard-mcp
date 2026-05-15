/**
 * ID generation for StoryboardMCP.
 * Deterministic, human-readable IDs — no external dependencies.
 */

export type StylePresetId =
  | 'premium_3d_animation'
  | 'claymation'
  | 'realistic_ugc_ad'
  | 'pov_style_ad'
  | 'cinematic_product_ad'
  | 'editorial_tabletop'
  | 'handheld_food_docu'
  | 'macro_texture_premium';

export type ProviderAdapterId =
  | 'generic'
  | 'gpt_image'
  | 'midjourney'
  | 'recraft'
  | 'nano_banana'
  | 'seedance'
  | 'kling'
  | 'runway'
  | 'veo';

export type ResourceId =
  | 'storyboard_anatomy'
  | 'product_physics_rules'
  | 'style_presets'
  | 'provider_adapters'
  | 'qa_checklist'
  | 'brand_memory_rules';

export const STYLE_PRESET_IDS: StylePresetId[] = [
  'premium_3d_animation',
  'claymation',
  'realistic_ugc_ad',
  'pov_style_ad',
  'cinematic_product_ad',
  'editorial_tabletop',
  'handheld_food_docu',
  'macro_texture_premium',
];

export const PROVIDER_ADAPTER_IDS: ProviderAdapterId[] = [
  'generic',
  'gpt_image',
  'midjourney',
  'recraft',
  'nano_banana',
  'seedance',
  'kling',
  'runway',
  'veo',
];

export const RESOURCE_IDS: ResourceId[] = [
  'storyboard_anatomy',
  'product_physics_rules',
  'style_presets',
  'provider_adapters',
  'qa_checklist',
  'brand_memory_rules',
];

let _counter = 0;

/** Generate a package ID like `pkg_20260515_chimney_001` */
export function generatePackageId(slug: string): string {
  _counter++;
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const safe = slug.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 20);
  const seq = String(_counter).padStart(3, '0');
  return `pkg_${date}_${safe}_${seq}`;
}
