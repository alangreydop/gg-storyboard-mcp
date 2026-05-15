/**
 * Legend icons used in storyboard frame annotations.
 */

import type { LegendIcon } from '../domain/types.js';

export const LEGEND_ICONS: LegendIcon[] = [
  { symbol: '🎬', label: 'SHOT', description: 'Shot type indicator' },
  { symbol: '📦', label: 'PRODUCT', description: 'Product presence in frame' },
  { symbol: '✋', label: 'HAND', description: 'Hand or human interaction' },
  { symbol: '💧', label: 'LIQUID', description: 'Liquid physics applies' },
  { symbol: '🔭', label: 'MACRO', description: 'Macro or extreme close-up' },
  { symbol: '⚠️', label: 'RISK', description: 'Physics or continuity risk' },
  { symbol: '🎵', label: 'AUDIO', description: 'Audio note for this frame' },
  { symbol: '📝', label: 'TEXT', description: 'On-screen text or caption' },
  { symbol: '🔗', label: 'CONT', description: 'Continuity requirement with adjacent frame' },
  { symbol: '❌', label: 'AVOID', description: 'Must avoid in this frame' },
];

const ICON_MAP = new Map<string, LegendIcon>(
  LEGEND_ICONS.map((i) => [i.label, i]),
);

export function getLegendIcon(label: string): LegendIcon | undefined {
  return ICON_MAP.get(label);
}

export function getDefaultLegendIcons(iconLabels: string[]): LegendIcon[] {
  return iconLabels
    .map((l) => ICON_MAP.get(l))
    .filter((i): i is LegendIcon => i !== undefined);
}
