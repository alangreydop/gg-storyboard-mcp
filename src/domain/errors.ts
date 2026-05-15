/**
 * Error classes for StoryboardMCP.
 */

export class StoryboardMCPError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
    this.name = 'StoryboardMCPError';
  }
}

export class ValidationError extends StoryboardMCPError {
  constructor(message: string) {
    super(message, 'VALIDATION_ERROR');
    this.name = 'ValidationError';
  }
}

export class ResourceNotFoundError extends StoryboardMCPError {
  constructor(resourceId: string) {
    super(`Resource not found: ${resourceId}`, 'RESOURCE_NOT_FOUND');
    this.name = 'ResourceNotFoundError';
  }
}

export class PresetNotFoundError extends StoryboardMCPError {
  constructor(presetId: string) {
    super(`Style preset not found: ${presetId}`, 'PRESET_NOT_FOUND');
    this.name = 'PresetNotFoundError';
  }
}

export class QABlockedError extends StoryboardMCPError {
  constructor(errorCount: number) {
    super(
      `QA blocked: ${errorCount} critical error(s) found`,
      'QA_BLOCKED',
    );
    this.name = 'QABlockedError';
  }
}
