/**
 * 8 style presets for StoryboardMCP.
 * 4 Tenframe-inspired + 4 G&G-specific.
 */

import type { StylePreset } from '../domain/types.js';
import type { StylePresetId } from '../domain/ids.js';

const STYLES: StylePreset[] = [
  // --- Tenframe-inspired ---
  {
    id: 'premium_3d_animation',
    name: 'Premium 3D Animation',
    useWhen: [
      'Family-friendly product',
      'Fun food campaigns',
      'Expressive character-driven stories',
      'Animated commercial look',
    ],
    avoidWhen: [
      'Serious premium adult product',
      'Alcoholic beverages',
      'Hyper-realistic campaigns',
      'Clinical or pharmaceutical content',
    ],
    visualPhrasing:
      'Stylized photorealistic 3D animated film aesthetic, premium family-film quality, expressive character design, warm eyes, friendly proportions, soft global illumination, rich material detail, cinematic color grading, polished high-budget animated commercial look.',
    cameraPhrasing:
      'Smooth cinematic camera moves, slight push-ins, clean arc shots, well-composed with intentional leading lines.',
    lightingPhrasing:
      'Soft global illumination, warm key light, gentle fill, no harsh shadows.',
    negativePhrasing: [
      'No reference to any specific copyrighted animation studio by name.',
      'No uncanny valley proportions.',
      'No dark or horror-adjacent lighting.',
    ],
    copyrightSafeRewrite:
      'Do not reference any copyrighted studio name. Describe the visual quality independently.',
  },
  {
    id: 'claymation',
    name: 'Claymation',
    useWhen: [
      'Artisan or handmade product',
      'Warm tactile food content',
      'Local bakery or confectionery',
      'Playful brand tone',
    ],
    avoidWhen: [
      'High-tech or sleek product',
      'Premium beverage (non-artisan)',
      'Clinical contexts',
    ],
    visualPhrasing:
      'Handcrafted stop-motion claymation aesthetic, visible plasticine texture, subtle fingerprints, miniature set design, handmade props, soft tungsten studio lighting, charming imperfect material finish, physical stop-motion feel.',
    cameraPhrasing:
      'Slightly jerky stop-motion frame cadence feel, close compositions, intimate scale.',
    lightingPhrasing:
      'Soft tungsten warmth, practical miniature lights, gentle shadows that feel physical.',
    negativePhrasing: [
      'No CGI slickness.',
      'No perfect surface finish.',
      'No digital glow effects.',
    ],
  },
  {
    id: 'realistic_ugc_ad',
    name: 'Realistic UGC Ad',
    useWhen: [
      'Instagram Reels',
      'TikTok content',
      'Lifestyle product',
      'Visual testimonial',
      'Relatable social-first campaign',
    ],
    avoidWhen: [
      'Luxury or premium minimalist product',
      'Corporate B2B context',
      'Medical or pharmaceutical',
    ],
    visualPhrasing:
      'Authentic user-generated content aesthetic, shot-on-phone realism, natural unposed framing, soft available daylight, slight handheld feel without shakiness, real-person proportions, lived-in setting, modest depth of field, relatable social-media-native tone.',
    cameraPhrasing:
      'Natural eye-level, slight handheld wobble, phone-native crop, candid framing.',
    lightingPhrasing:
      'Natural available daylight, window light, no hard artificial strobes.',
    negativePhrasing: [
      'No studio lighting.',
      'No perfect symmetry.',
      'No overly produced look.',
    ],
  },
  {
    id: 'pov_style_ad',
    name: 'POV Style Ad',
    useWhen: [
      'Hands preparing product',
      'Beverage or food in use',
      'Immersive product interaction',
      'First-person experience campaigns',
    ],
    avoidWhen: [
      'Product needs full third-person context',
      'Character face is central to story',
    ],
    visualPhrasing:
      'First-person point-of-view perspective, hands-and-arms framing, natural eye-level or slightly downward angle, immersive product interaction, no third-person view of the main character, authentic phone or action-camera feel.',
    cameraPhrasing:
      'First-person handheld, arms in frame, slightly downward angle, no full-body third-person shots.',
    lightingPhrasing:
      'Natural ambient light, soft overhead fill, consistent with a real-world setting.',
    negativePhrasing: [
      'No full-body third-person character shots.',
      'No disembodied floating hands without arms.',
    ],
  },

  // --- G&G-specific ---
  {
    id: 'cinematic_product_ad',
    name: 'Cinematic Product Ad',
    useWhen: [
      'Premium product hero shot',
      'E-commerce hero image',
      'High-value advertising',
      'Packaging showcase',
    ],
    avoidWhen: ['UGC-native content', 'DIY or artisan narrative'],
    visualPhrasing:
      'Cinematic product advertising aesthetic, controlled studio lighting, precise highlights, premium material rendering, realistic scale, strong product readability, clean composition, commercial-grade art direction, polished but believable surfaces.',
    cameraPhrasing:
      'Tripod-steady, deliberate camera placement, hero framing, slight low angle to elevate product.',
    lightingPhrasing:
      'Controlled softbox key light, precise product rim light, neutral or dark gradient background.',
    negativePhrasing: [
      'No messy or cluttered backgrounds.',
      'No casual handheld framing.',
      'No overly warm or cool color casts that distort product color.',
    ],
  },
  {
    id: 'editorial_tabletop',
    name: 'Editorial Tabletop',
    useWhen: [
      'Food and beverage',
      'Product packs with ingredients',
      'Recipe content',
      'Tables, props, texture',
      'Magazine-quality food styling',
    ],
    avoidWhen: ['Digital or tech product', 'Abstract concept campaigns'],
    visualPhrasing:
      'Editorial tabletop photography aesthetic, carefully arranged product and ingredients, natural texture detail, balanced negative space, controlled daylight or softbox lighting, believable food styling, magazine-quality composition.',
    cameraPhrasing:
      'Overhead or 45-degree angle, deliberate prop arrangement, clean sight lines.',
    lightingPhrasing:
      'Diffused natural light or large softbox, soft shadows that define texture.',
    negativePhrasing: [
      'No messy unintentional compositions.',
      'No harsh shadows that obscure product.',
    ],
  },
  {
    id: 'handheld_food_docu',
    name: 'Handheld Food Documentary',
    useWhen: [
      'Real kitchen or workshop setting',
      'Artisan production process',
      'Local food brand',
      'Behind-the-scenes campaign',
    ],
    avoidWhen: ['Polished premium product', 'Sterile clinical setting'],
    visualPhrasing:
      'Handheld food documentary aesthetic, natural kitchen or workshop environment, tactile process shots, real hands, honest lighting, imperfect but intentional framing, warm documentary realism, clear product process storytelling.',
    cameraPhrasing:
      'Handheld, loose but not shaky, close to the action, observational.',
    lightingPhrasing:
      'Practical kitchen lighting, warm tungsten, natural window fill, no artificial key lights.',
    negativePhrasing: [
      'No overly polished set design.',
      'No studio-clean backgrounds.',
    ],
  },
  {
    id: 'macro_texture_premium',
    name: 'Macro Texture Premium',
    useWhen: [
      'Ice cream',
      'Chocolate',
      'Cream or sauce',
      'Textured packaging',
      'Sensory food product',
    ],
    avoidWhen: [
      'Wide environmental shots',
      'Action-heavy sequences',
      'Character-focused stories',
    ],
    visualPhrasing:
      'Premium macro texture aesthetic, close product detail, controlled shallow depth of field no stronger than f/2.8 equivalent, crisp texture on the hero surface, tactile realism, rich highlights, believable scale and material behavior.',
    cameraPhrasing:
      'Macro lens perspective, razor-thin focus plane on texture, stable tripod.',
    lightingPhrasing:
      'Precision directional light to reveal texture, controlled specular highlights.',
    negativePhrasing: [
      'No depth of field stronger than f/2.8 equivalent.',
      'No blurry or unidentifiable product surface.',
    ],
  },
];

const STYLE_MAP = new Map<StylePresetId, StylePreset>(
  STYLES.map((s) => [s.id, s]),
);

export function getAllStylePresets(): StylePreset[] {
  return STYLES;
}

export function getStylePreset(id: StylePresetId): StylePreset | undefined {
  return STYLE_MAP.get(id);
}

export function getTenframeInspiredPresets(): StylePreset[] {
  return STYLES.slice(0, 4);
}

export function getGGSpecificPresets(): StylePreset[] {
  return STYLES.slice(4);
}
