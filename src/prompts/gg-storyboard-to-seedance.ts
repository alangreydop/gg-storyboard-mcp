/**
 * Prompt: gg_storyboard_to_seedance
 * Turn an existing storyboard package into a Seedance video prompt.
 */

export const GG_STORYBOARD_TO_SEEDANCE_NAME = 'gg_storyboard_to_seedance';

export const GG_STORYBOARD_TO_SEEDANCE_DESCRIPTION =
  'Turn this storyboard package into a Seedance 2.0 video prompt using compile_video_prompt.';

export const GG_STORYBOARD_TO_SEEDANCE_MESSAGES = [
  {
    role: 'user' as const,
    content: {
      type: 'text' as const,
      text: `You are working with the G&G Storyboard MCP server.

Take the storyboard package JSON below and call **compile_video_prompt** with:
- provider: "seedance"
- audioPolicy: {{audio_policy}}

Then present the resulting video prompt in a clean copyable format, along with the shot list and continuity rules.

Storyboard package JSON:
{{storyboard_package_json}}`,
    },
  },
];
