/**
 * Prompt: gg_qa_visual_prompt
 * Audit a prompt package before generation.
 */

export const GG_QA_VISUAL_PROMPT_NAME = 'gg_qa_visual_prompt';

export const GG_QA_VISUAL_PROMPT_DESCRIPTION =
  'Audit a storyboard prompt package before generation using qa_storyboard_package.';

export const GG_QA_VISUAL_PROMPT_MESSAGES = [
  {
    role: 'user' as const,
    content: {
      type: 'text' as const,
      text: `You are working with the G&G Storyboard MCP server.

Call **qa_storyboard_package** with:
- promptPackage: {{prompt}}
- strictness: {{strictness}}

Report:
1. Overall QA result (PASS / WARN / BLOCKED)
2. Score (0–100)
3. List of errors (must fix before delivery)
4. List of warnings (review recommended)
5. Suggestions (optional improvements)
6. If there's a fixedPrompt, present it as the recommended replacement`,
    },
  },
];
