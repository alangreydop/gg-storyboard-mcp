/**
 * Layout definitions for contact sheets.
 */

export interface LayoutDefinition {
  id: string;
  name: string;
  frameCount: number;
  columns: number;
  rows: number;
  aspectRatio: string;
  description: string;
  promptFragment: string;
}

export const LAYOUTS: LayoutDefinition[] = [
  {
    id: 'contact_sheet_10x1_16_9',
    name: '10-Frame Contact Sheet (16:9)',
    frameCount: 10,
    columns: 5,
    rows: 2,
    aspectRatio: '16:9',
    description: 'Standard 10-frame storyboard contact sheet in 16:9 landscape format.',
    promptFragment:
      'Single image showing a 10-frame storyboard contact sheet layout. 5 columns, 2 rows. 16:9 total aspect ratio. Each frame cell has a caption area below. Header band at top with title. Footer band at bottom with legend.',
  },
  {
    id: 'contact_sheet_10x1_vertical',
    name: '10-Frame Contact Sheet (9:16 vertical)',
    frameCount: 10,
    columns: 2,
    rows: 5,
    aspectRatio: '9:16',
    description: 'Standard 10-frame storyboard contact sheet in 9:16 vertical format.',
    promptFragment:
      'Single image showing a 10-frame storyboard contact sheet layout. 2 columns, 5 rows. 9:16 total aspect ratio. Each frame cell has a caption area below. Header band at top with title. Footer band at bottom with legend.',
  },
  {
    id: 'contact_sheet_10x1_square',
    name: '10-Frame Contact Sheet (1:1 square)',
    frameCount: 10,
    columns: 5,
    rows: 2,
    aspectRatio: '1:1',
    description: 'Standard 10-frame storyboard contact sheet in square format.',
    promptFragment:
      'Single image showing a 10-frame storyboard contact sheet layout. 5 columns, 2 rows. 1:1 square total aspect ratio. Each frame cell has a caption area below. Header band at top with title. Footer band at bottom with legend.',
  },
];

const LAYOUT_MAP = new Map<string, LayoutDefinition>(
  LAYOUTS.map((l) => [l.id, l]),
);

export function getLayout(id: string): LayoutDefinition | undefined {
  return LAYOUT_MAP.get(id);
}

export function getLayoutForFormat(
  targetFormat: 'landscape_16_9' | 'vertical_9_16' | 'square_1_1' | 'contact_sheet_16_9',
): LayoutDefinition {
  switch (targetFormat) {
    case 'vertical_9_16':
      return LAYOUTS[1];
    case 'square_1_1':
      return LAYOUTS[2];
    case 'landscape_16_9':
    case 'contact_sheet_16_9':
    default:
      return LAYOUTS[0];
  }
}
