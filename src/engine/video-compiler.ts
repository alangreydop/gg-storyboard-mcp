/**
 * Video prompt compiler — converts PromptPackage into provider-specific video prompts.
 */

import type {
  PromptPackage,
  FrameSpec,
  CompileVideoPromptOutput,
} from '../domain/types.js';
import type { ProviderAdapterId } from '../domain/ids.js';
import { getStylePreset } from '../presets/styles.js';
import type { StylePresetId } from '../domain/ids.js';

type VideoProvider = 'seedance' | 'kling' | 'runway' | 'veo' | 'generic_video';
type AudioPolicy = 'no_music_environment_only' | 'music_allowed' | 'silent';
type CameraContinuity = 'strict' | 'natural' | 'loose';
type TextOverlayPolicy = 'no_text' | 'minimal_text' | 'match_storyboard';

function buildStylePreamble(pkg: PromptPackage): string {
  const { brief } = pkg;
  const preset = brief.stylePreset !== 'custom'
    ? getStylePreset(brief.stylePreset as StylePresetId)
    : null;

  const styleLine = preset
    ? `${preset.visualPhrasing} ${preset.cameraPhrasing}`
    : brief.customStyle ?? 'Realistic product video, commercial quality.';

  const durationLine = `Total duration: ${brief.durationSec} seconds.`;
  const formatLine = `Format: ${brief.targetFormat}.`;

  return [styleLine, durationLine, formatLine].join(' ');
}

function buildSeedanceShot(frame: FrameSpec): string {
  const start = ((frame.index - 1) * frame.durationSec).toFixed(1);
  const end = (frame.index * frame.durationSec).toFixed(1);

  const lines = [
    `SHOT ${frame.index} (${start}s–${end}s):`,
    `${frame.subject}. ${frame.action}. ${frame.composition}. ${frame.camera}. ${frame.lighting}.`,
  ];

  if (frame.physicsNotes && frame.physicsNotes.length > 0) {
    lines.push(frame.physicsNotes.join(' '));
  }

  return lines.join('\n');
}

function buildGenericVideoShot(frame: FrameSpec): string {
  return `Shot ${frame.index}: ${frame.caption} — ${frame.subject}, ${frame.action}. Camera: ${frame.camera}.`;
}

function buildAudioLine(audioPolicy: AudioPolicy): string {
  switch (audioPolicy) {
    case 'no_music_environment_only':
      return 'AUDIO: Environment and ambient sound only. No music.';
    case 'music_allowed':
      return 'AUDIO: Background music allowed. Match energy to visual content.';
    case 'silent':
      return 'AUDIO: Silent. No audio output.';
  }
}

function buildContinuityRules(
  frames: FrameSpec[],
  cameraContinuity: CameraContinuity,
): string[] {
  const rules: string[] = [];

  if (cameraContinuity === 'strict') {
    rules.push('Maintain consistent lighting direction across all shots.');
    rules.push('Maintain consistent product appearance across all shots — no color or geometry changes.');
    rules.push('Camera cuts must respect 180-degree rule for character/product orientation.');
  } else if (cameraContinuity === 'natural') {
    rules.push('Allow natural lighting variation between exterior and interior shots.');
    rules.push('Product must remain visually consistent in color and shape.');
  } else {
    rules.push('Loose continuity — allow style variation between shots.');
  }

  // Frame-specific continuity notes
  for (const frame of frames) {
    if (frame.continuityNotes) {
      rules.push(...frame.continuityNotes);
    }
  }

  return rules;
}

function buildNegativeInstructions(
  pkg: PromptPackage,
  textOverlayPolicy: TextOverlayPolicy,
): string[] {
  const negatives: string[] = [];

  if (textOverlayPolicy === 'no_text') {
    negatives.push('No text overlays or on-screen text.');
  }

  if (pkg.brief.productMode === 'named_reference') {
    negatives.push('Do not invent product claims or modify packaging appearance.');
  }

  negatives.push('No jump cuts that violate established camera position.');
  negatives.push('No accidental product duplication or cloning artifacts.');

  return negatives;
}

export function compileVideoPrompt(
  pkg: PromptPackage,
  provider: VideoProvider,
  audioPolicy: AudioPolicy,
  cameraContinuity: CameraContinuity,
  textOverlayPolicy: TextOverlayPolicy,
): CompileVideoPromptOutput {
  const { frames } = pkg;
  const preamble = buildStylePreamble(pkg);
  const audio = buildAudioLine(audioPolicy);
  const continuityRules = buildContinuityRules(frames, cameraContinuity);
  const negativeInstructions = buildNegativeInstructions(pkg, textOverlayPolicy);

  let videoPrompt: string;
  let providerAdapter: ProviderAdapterId;

  if (provider === 'seedance') {
    providerAdapter = 'seedance';
    const shots = frames.map(buildSeedanceShot).join('\n\n');

    videoPrompt = [
      `=== SEEDANCE VIDEO PROMPT ===`,
      '',
      preamble,
      '',
      '--- SHOT LIST ---',
      shots,
      '',
      audio,
      '',
      '--- CONTINUITY ---',
      continuityRules.join('\n'),
      '',
      '--- NEGATIVE ---',
      negativeInstructions.join('\n'),
    ].join('\n');
  } else {
    // Generic video format for kling, runway, veo
    providerAdapter = provider === 'generic_video' ? 'generic' : (provider as ProviderAdapterId);
    const shots = frames.map(buildGenericVideoShot).join('\n');

    videoPrompt = [
      `=== VIDEO PROMPT (${provider.toUpperCase()}) ===`,
      '',
      preamble,
      '',
      shots,
      '',
      audio,
      '',
      'CONTINUITY: ' + continuityRules.join(' '),
      'NEGATIVE: ' + negativeInstructions.join(' '),
    ].join('\n');
  }

  return {
    provider: providerAdapter,
    videoPrompt,
    shotList: frames,
    negativeInstructions,
    continuityRules,
  };
}
