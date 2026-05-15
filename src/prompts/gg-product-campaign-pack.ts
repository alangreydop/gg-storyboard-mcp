/**
 * Prompt: gg_product_campaign_pack
 * Create a full prompt pack for a product campaign.
 */

export const GG_PRODUCT_CAMPAIGN_PACK_NAME = 'gg_product_campaign_pack';

export const GG_PRODUCT_CAMPAIGN_PACK_DESCRIPTION =
  'Create a complete prompt pack for a product campaign using create_campaign_prompt_pack.';

export const GG_PRODUCT_CAMPAIGN_PACK_MESSAGES = [
  {
    role: 'user' as const,
    content: {
      type: 'text' as const,
      text: `You are working with the G&G Storyboard MCP server.

Call **create_campaign_prompt_pack** with:
- brief: {{brief}}
- deliverables: {{deliverables}}
- providerTargets: {{provider_targets}}

Present the full campaign pack including:
1. Master brief summary
2. Each deliverable (contact sheet prompt, video prompt, QA report)
3. Variant list
4. Handoff markdown for the production team`,
    },
  },
];
