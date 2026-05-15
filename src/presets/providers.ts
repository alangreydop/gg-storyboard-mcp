/**
 * Provider adapters for StoryboardMCP.
 * 9 adapters: generic, gpt_image, midjourney, recraft, nano_banana,
 * seedance, kling, runway, veo.
 */

import type { ProviderAdapter } from '../domain/types.js';
import type { ProviderAdapterId } from '../domain/ids.js';

const PROVIDERS: ProviderAdapter[] = [
  {
    id: 'generic',
    name: 'Generic (portable)',
    supportsNegativePrompt: true,
    supportsImageReference: true,
    supportsStructuredJson: true,
    preferredPromptLength: 'long',
    strengths: [
      'Maximum portability across systems',
      'Full structured layout instructions',
      'Detailed negative instructions inline',
    ],
    weaknesses: ['Not optimized for any specific model'],
    rewriteRules: [
      'Include all layout instructions explicitly.',
      'Embed negative instructions in the prompt body.',
      'Use structured sections: STYLE, LAYOUT, FRAMES, NEGATIVE.',
    ],
  },
  {
    id: 'gpt_image',
    name: 'GPT Image (OpenAI)',
    supportsNegativePrompt: false,
    supportsImageReference: true,
    supportsStructuredJson: false,
    preferredPromptLength: 'medium',
    strengths: [
      'Natural language understanding',
      'Image reference support',
      'Text rendering (may still fail)',
    ],
    weaknesses: [
      'No separate negative prompt field',
      'Text rendering unreliable',
    ],
    rewriteRules: [
      'Use natural structured language, not parameter syntax.',
      'Weave negatives into the positive description ("...without X", "avoiding Y").',
      'For product real: include [REFERENCE IMAGE OF PRODUCT_NAME] instruction.',
      'Request legible text explicitly, but assume it may fail.',
      'Avoid Midjourney-style flags (--ar, --no, etc.).',
    ],
  },
  {
    id: 'midjourney',
    name: 'Midjourney',
    supportsNegativePrompt: true,
    supportsImageReference: true,
    supportsStructuredJson: false,
    preferredPromptLength: 'short',
    strengths: [
      'Excellent style adherence',
      'Fast iteration',
      'Strong visual aesthetics',
    ],
    weaknesses: [
      'Poor at text rendering',
      'Poor at multi-frame layouts',
      'Interprets reference images loosely',
    ],
    rewriteRules: [
      'Put layout and grid description at the very start.',
      'Use compact visual language, avoid long narrative sentences.',
      'Append --ar 16:9 (or appropriate ratio) at the end.',
      'Use --no only for truly critical negatives (max 5 items).',
      'Avoid structured JSON syntax in the prompt.',
    ],
  },
  {
    id: 'recraft',
    name: 'Recraft',
    supportsNegativePrompt: true,
    supportsImageReference: true,
    supportsStructuredJson: false,
    preferredPromptLength: 'medium',
    strengths: [
      'Graphic styles, logos, vectors',
      'Clean composition',
      'Shape preservation with references',
    ],
    weaknesses: [
      'Less strong on photorealistic narrative',
      'Not ideal for multi-frame storyboards',
    ],
    rewriteRules: [
      'Favor formal shape and composition description over narrative.',
      'When using reference: explicitly request shape/form preservation.',
      'Less narrative phrasing, more formal descriptor language.',
    ],
  },
  {
    id: 'nano_banana',
    name: 'Nano Banana',
    supportsNegativePrompt: true,
    supportsImageReference: true,
    supportsStructuredJson: true,
    preferredPromptLength: 'medium',
    strengths: [
      'Semantic precision',
      'Follows complex rules when well-structured',
      'Handles product restrictions well',
    ],
    weaknesses: ['Less publicly documented parameters'],
    rewriteRules: [
      'Use semantic structured language.',
      'Separate product physics and restrictions into a dedicated block.',
      'Keep constraints explicit and numbered.',
    ],
  },
  {
    id: 'seedance',
    name: 'Seedance',
    supportsNegativePrompt: true,
    supportsImageReference: false,
    supportsStructuredJson: false,
    preferredPromptLength: 'long',
    strengths: [
      'Shot-by-shot video generation',
      'Consistent visual style across shots',
      'Strong at product lifestyle content',
    ],
    weaknesses: [
      'No image reference support in standard mode',
      'Text overlay unreliable',
    ],
    rewriteRules: [
      'Use shot-by-shot structure: SHOT 1 (0–1.5s): ...',
      '10 shots for 15-second videos, 1.5s per shot.',
      'One clear action per shot.',
      'Strict camera continuity between shots.',
      'No text overlay unless explicitly requested.',
      'Audio: environment only unless music is specified.',
      'Include overall style preamble before shot list.',
    ],
  },
  {
    id: 'kling',
    name: 'Kling',
    supportsNegativePrompt: true,
    supportsImageReference: false,
    supportsStructuredJson: false,
    preferredPromptLength: 'medium',
    strengths: ['Video generation', 'Decent motion quality'],
    weaknesses: ['V1: treated as generic video adapter'],
    rewriteRules: [
      'V1: use generic video structure until Kling-specific rules are documented.',
      'Do not invent parameters not confirmed in official docs.',
    ],
  },
  {
    id: 'runway',
    name: 'Runway',
    supportsNegativePrompt: true,
    supportsImageReference: true,
    supportsStructuredJson: false,
    preferredPromptLength: 'medium',
    strengths: ['Image-to-video', 'Cinematic motion quality'],
    weaknesses: ['V1: treated as generic video adapter'],
    rewriteRules: [
      'V1: use generic video structure until Runway-specific rules are documented.',
      'Do not invent parameters not confirmed in official docs.',
    ],
  },
  {
    id: 'veo',
    name: 'Veo (Google)',
    supportsNegativePrompt: false,
    supportsImageReference: false,
    supportsStructuredJson: false,
    preferredPromptLength: 'medium',
    strengths: ['High-quality video generation', 'Strong camera motion'],
    weaknesses: ['V1: treated as generic video adapter', 'No negative prompt'],
    rewriteRules: [
      'V1: use generic video structure until Veo-specific rules are documented.',
      'Weave negatives into positive descriptions.',
      'Do not invent parameters not confirmed in official docs.',
    ],
  },
];

const PROVIDER_MAP = new Map<ProviderAdapterId, ProviderAdapter>(
  PROVIDERS.map((p) => [p.id, p]),
);

export function getAllProviderAdapters(): ProviderAdapter[] {
  return PROVIDERS;
}

export function getProviderAdapter(
  id: ProviderAdapterId,
): ProviderAdapter | undefined {
  return PROVIDER_MAP.get(id);
}

export function getVideoProviders(): ProviderAdapter[] {
  return PROVIDERS.filter((p) =>
    ['seedance', 'kling', 'runway', 'veo'].includes(p.id),
  );
}

export function getImageProviders(): ProviderAdapter[] {
  return PROVIDERS.filter((p) =>
    ['generic', 'gpt_image', 'midjourney', 'recraft', 'nano_banana'].includes(p.id),
  );
}
