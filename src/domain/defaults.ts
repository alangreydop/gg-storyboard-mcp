/**
 * Default values for StoryboardMCP domain objects.
 */

import type { ProductReferencePolicy, QAReport } from './types.js';

export const DEFAULT_DURATION_SEC = 15;
export const DEFAULT_FRAME_COUNT = 10;
export const DEFAULT_FRAME_DURATION_SEC = DEFAULT_DURATION_SEC / DEFAULT_FRAME_COUNT; // 1.5

export const DEFAULT_PRODUCT_REFERENCE_POLICY: ProductReferencePolicy = {
  usePlaceholder: true,
  placeholderLabel: 'PRODUCT',
  preservePackagingGeometry: true,
  preserveLabelHierarchy: true,
  preserveColorBlocking: true,
  avoidInventedClaims: true,
  allowGenericSubstitution: false,
  scaleCritical: true,
  handScaleReference: 'average_adult_hand',
};

export const EMPTY_QA_REPORT: QAReport = {
  passed: true,
  score: 100,
  errors: [],
  warnings: [],
  suggestions: [],
};

export const VERSION = '0.1.0' as const;

/** Minimum product presence count for named_reference mode */
export const MIN_PRODUCT_HERO_FRAMES = 2;

/** Maximum DoF equivalent (enforced in QA physics check) */
export const MAX_DOF_EQUIVALENT = 2.8;
