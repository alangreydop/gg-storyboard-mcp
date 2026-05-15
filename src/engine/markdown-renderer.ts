/**
 * Markdown renderer for StoryboardMCP tool outputs.
 * All human-readable text generation lives here.
 */

import type {
  StoryboardPlan,
  BuildFrameBreakdownOutput,
  QAReport,
  FrameSpec,
} from '../domain/types.js';

export function renderPlanMarkdown(
  plan: StoryboardPlan,
  needsUserDecision: boolean,
  recommendedNextTool: string,
): string {
  const lines: string[] = [
    `# ${plan.title}`,
    plan.subtitle ? `*${plan.subtitle}*` : '',
    '',
    `## Narrative Arc`,
    plan.narrativeArc,
    '',
    `**Style:** \`${plan.stylePreset}\``,
    `**Setting:** ${plan.setting}`,
    `**Product handling:** ${plan.productHandling}`,
    '',
  ];

  if (plan.character) {
    lines.push(`**Character:** ${plan.character.description}`);
    if (plan.character.handSize) {
      lines.push(`**Hand scale:** ${plan.character.handSize}`);
    }
    lines.push('');
  }

  lines.push('## Frame Flow');
  plan.frameFlow.forEach((f, i) => {
    lines.push(`${i + 1}. ${f}`);
  });
  lines.push('');

  if (plan.assumptions.length > 0) {
    lines.push('## Assumptions');
    plan.assumptions.forEach((a) => lines.push(`- ${a}`));
    lines.push('');
  }

  if (plan.openQuestions.length > 0) {
    lines.push('## Open Questions');
    plan.openQuestions.forEach((q) => lines.push(`- ${q}`));
    lines.push('');
  }

  if (plan.riskFlags.length > 0) {
    lines.push('## Risk Flags');
    plan.riskFlags.forEach((r) => {
      lines.push(`- **[${r.severity.toUpperCase()}]** ${r.code}: ${r.message}`);
    });
    lines.push('');
  }

  if (needsUserDecision) {
    lines.push('---');
    lines.push('⚠️ **User decision needed** before proceeding. See open questions above.');
    lines.push('');
  }

  lines.push(`**→ Recommended next tool:** \`${recommendedNextTool}\``);

  return lines.filter((l) => l !== undefined).join('\n');
}

export function renderFrameBreakdownMarkdown(
  output: BuildFrameBreakdownOutput,
): string {
  const lines: string[] = [
    '# Frame Breakdown',
    '',
    `**Frames:** ${output.frames.length}`,
    '',
    '## Shot Mix',
    `- Wide: ${output.shotMix.wide}`,
    `- Medium: ${output.shotMix.medium}`,
    `- Close-up: ${output.shotMix.closeUp}`,
    `- Macro: ${output.shotMix.macro}`,
    `- Hero: ${output.shotMix.hero}`,
    `- POV: ${output.shotMix.pov}`,
    `- Top-down: ${output.shotMix.topDown}`,
    '',
    '## Frames',
    '',
  ];

  for (const frame of output.frames) {
    lines.push(renderFrameMarkdown(frame));
    lines.push('');
  }

  if (output.continuityMap.length > 0) {
    lines.push('## Continuity Notes');
    output.continuityMap.forEach((c) => lines.push(`- ${c}`));
    lines.push('');
  }

  if (output.riskFlags.length > 0) {
    lines.push('## Risk Flags');
    output.riskFlags.forEach((r) => {
      lines.push(
        `- **[${r.severity.toUpperCase()}]** \`${r.code}\`${r.frameIndex !== undefined ? ` (F${r.frameIndex})` : ''}: ${r.message}`,
      );
    });
  }

  return lines.join('\n');
}

function renderFrameMarkdown(frame: FrameSpec): string {
  const lines = [
    `### F${frame.index} – ${frame.label}`,
    `**Duration:** ${frame.durationSec}s | **Shot:** ${frame.shotType} | **Product:** ${frame.productPresence}`,
    `**Caption:** ${frame.caption}`,
    `**Subject:** ${frame.subject}`,
    `**Action:** ${frame.action}`,
    `**Composition:** ${frame.composition}`,
    `**Camera:** ${frame.camera}`,
    `**Lighting:** ${frame.lighting}`,
  ];

  if (frame.physicsNotes && frame.physicsNotes.length > 0) {
    lines.push(`**Physics:** ${frame.physicsNotes.join('; ')}`);
  }

  if (frame.negativeInstructions && frame.negativeInstructions.length > 0) {
    lines.push(`**Negative:** ${frame.negativeInstructions.join('; ')}`);
  }

  return lines.join('\n');
}

export function renderQAReportMarkdown(report: QAReport): string {
  const status = report.errors.length > 0 ? '🔴 BLOCKED' : report.warnings.length > 0 ? '🟡 WARN' : '🟢 PASS';

  const lines: string[] = [
    `# QA Report — ${status}`,
    '',
    `**Score:** ${report.score}/100`,
    `**Status:** ${report.passed ? 'PASSED' : 'FAILED'}`,
    '',
  ];

  if (report.errors.length > 0) {
    lines.push('## Errors (must fix)');
    report.errors.forEach((e) => {
      lines.push(
        `- **[ERROR]** \`${e.code}\`${e.frameIndex !== undefined ? ` F${e.frameIndex}` : ''}: ${e.message}${e.fix ? ` → Fix: ${e.fix}` : ''}`,
      );
    });
    lines.push('');
  }

  if (report.warnings.length > 0) {
    lines.push('## Warnings (review recommended)');
    report.warnings.forEach((w) => {
      lines.push(
        `- **[WARN]** \`${w.code}\`${w.frameIndex !== undefined ? ` F${w.frameIndex}` : ''}: ${w.message}`,
      );
    });
    lines.push('');
  }

  if (report.suggestions.length > 0) {
    lines.push('## Suggestions (optional)');
    report.suggestions.forEach((s) => {
      lines.push(`- \`${s.code}\`: ${s.message}`);
    });
    lines.push('');
  }

  if (report.fixedPrompt) {
    lines.push('## Fixed Prompt');
    lines.push('```');
    lines.push(report.fixedPrompt);
    lines.push('```');
  }

  return lines.join('\n');
}
