/**
 * Provider adapter — rewrites a prompt package for a specific provider.
 */

import type {
  PromptPackage,
  AdaptPromptForProviderOutput,
} from '../domain/types.js';
import type { ProviderAdapterId } from '../domain/ids.js';
import { getProviderAdapter } from '../presets/providers.js';

function buildNegativeFromFrames(pkg: PromptPackage): string[] {
  const negatives = new Set<string>();

  for (const frame of pkg.frames) {
    if (frame.negativeInstructions) {
      frame.negativeInstructions.forEach((n) => negatives.add(n));
    }
  }

  if (pkg.brief.productMode === 'named_reference') {
    negatives.add('Do not invent product claims.');
    negatives.add('Do not distort packaging.');
  }

  return Array.from(negatives);
}

export function adaptForProvider(
  pkg: PromptPackage,
  providerId: ProviderAdapterId,
  _preserveStructure: boolean,
  includeNegativePrompt: boolean,
): AdaptPromptForProviderOutput {
  const adapter = getProviderAdapter(providerId);
  const warnings: string[] = [];
  const negatives = buildNegativeFromFrames(pkg);

  if (!adapter) {
    return {
      provider: providerId,
      prompt: pkg.contactSheetPrompt,
      warnings: [`Unknown provider: ${providerId}. Returning original prompt.`],
    };
  }

  let prompt = pkg.contactSheetPrompt;
  let negativePrompt: string | undefined;
  const parameters: Record<string, unknown> = {};

  switch (providerId) {
    case 'midjourney': {
      // Compact, visual-first, no long narrative sections
      const aspectRatio =
        pkg.brief.targetFormat === 'vertical_9_16'
          ? '9:16'
          : pkg.brief.targetFormat === 'square_1_1'
            ? '1:1'
            : '16:9';

      const frameLines = pkg.frames
        .map((f) => `F${f.index}: ${f.caption} | ${f.shotType} | ${f.action}`)
        .join('\n');

      const topNegatives = negatives.slice(0, 5)
        .map((n) => n.replace(/^No /i, '').replace(/\.$/, '').trim())
        .join(', ');

      prompt = [
        `10-frame storyboard contact sheet, ${aspectRatio}`,
        pkg.brief.stylePreset,
        frameLines,
        `--ar ${aspectRatio}`,
        topNegatives ? `--no ${topNegatives}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      parameters['aspect_ratio'] = aspectRatio;
      break;
    }

    case 'gpt_image': {
      // Natural language, negatives woven in
      const negativeWeave = negatives.length > 0
        ? `\n\nAVOID: ${negatives.join(' ')}`
        : '';

      prompt = pkg.contactSheetPrompt + negativeWeave;

      if (!adapter.supportsNegativePrompt) {
        warnings.push('GPT Image does not support a separate negative prompt field. Negatives woven into prompt body.');
      }
      break;
    }

    case 'recraft': {
      // Shape-focused, concise
      prompt = pkg.contactSheetPrompt
        .replace(/=== G&G STORYBOARD CONTACT SHEET ===/g, 'CONTACT SHEET STORYBOARD')
        .replace(/--- [A-Z]+ ---\n/g, '');

      if (includeNegativePrompt) {
        negativePrompt = negatives.join('. ');
      }
      break;
    }

    case 'nano_banana': {
      // Semantic, structured with numbered constraints
      const constraintBlock = negatives
        .map((n, i) => `${i + 1}. ${n}`)
        .join('\n');

      prompt = pkg.contactSheetPrompt + '\n\nCONSTRAINTS:\n' + constraintBlock;
      break;
    }

    default: {
      // generic and others: return as-is
      if (includeNegativePrompt) {
        negativePrompt = negatives.join('\n');
      }
    }
  }

  if (!adapter.supportsImageReference && pkg.brief.productMode === 'named_reference') {
    warnings.push(
      `${adapter.name} does not support image references. Product reference placeholder kept as text instruction only.`,
    );
  }

  return {
    provider: providerId,
    prompt,
    negativePrompt: includeNegativePrompt ? negativePrompt : undefined,
    parameters: Object.keys(parameters).length > 0 ? parameters : undefined,
    warnings,
  };
}
