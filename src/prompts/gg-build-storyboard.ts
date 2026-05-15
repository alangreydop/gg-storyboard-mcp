/**
 * Prompt: gg_build_storyboard
 * Full workflow: brief → plan → frames → contact sheet → QA
 */

export const GG_BUILD_STORYBOARD_NAME = 'gg_build_storyboard';

export const GG_BUILD_STORYBOARD_DESCRIPTION =
  'Build a Grande&Gordo storyboard from a product campaign brief. Runs: plan_storyboard → build_frame_breakdown → compile_contact_sheet_prompt → qa_storyboard_package.';

export const GG_BUILD_STORYBOARD_MESSAGES = [
  {
    role: 'user' as const,
    content: {
      type: 'text' as const,
      text: `You are working with the G&G Storyboard MCP server.

To build a storyboard, follow this workflow in order:

1. Call **plan_storyboard** with the brief text. If it returns needsUserDecision: true, ask the user for missing info.
2. Call **build_frame_breakdown** with the plan + brief from step 1.
3. Call **compile_contact_sheet_prompt** with brief + plan + frames from steps 1–2.
4. Call **qa_storyboard_package** with the resulting promptPackage.
5. If QA passes, present the contactSheetPrompt and structured package.
6. If QA has errors, report them and offer to fix before delivery.

The user brief is: {{brief}}
Style preference: {{style}}
Provider target: {{provider}}
Product reference mode: {{product_reference}}`,
    },
  },
];
