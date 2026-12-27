import type { BlockSceneId, CatalogGroupSpec, ComponentGroupId } from './catalog-types.ts';

export const COMPONENT_GROUPS: readonly (CatalogGroupSpec & { readonly id: ComponentGroupId })[] = [
  {
    id: 'actions-feedback',
    label: 'Actions & Feedback',
    description:
      'Action triggers, status labels, alert banners, loading placeholders, and keycaps.',
  },
  {
    id: 'form-controls',
    label: 'Form Controls',
    description: 'Density-bound text inputs, multi-line fields, switches, and radio groups.',
  },
  {
    id: 'layout-data',
    label: 'Layout & Data',
    description: 'Surface containers, structural dividers, tabular data, and custom scroll areas.',
  },
  {
    id: 'navigation-disclosure',
    label: 'Navigation & Disclosure',
    description: 'Animated disclosure panels and tab switchers with spring active indicators.',
  },
  {
    id: 'overlays',
    label: 'Overlays',
    description:
      'Motion-bridged dialogs, swipeable sheets, menus, anchored popovers, and tooltips.',
  },
  {
    id: 'ai-conversation',
    label: 'AI & Conversation',
    description:
      'Conversational messages, bubbles, attachments, status markers, reasoning traces, streaming scrollers, and questionnaires.',
  },
];

export const BLOCK_SCENES: readonly (CatalogGroupSpec & { readonly id: BlockSceneId })[] = [
  {
    id: 'documentation',
    label: 'Documentation',
    description:
      'Composable documentation layout, callouts, copy buttons, pre-tokenized code blocks, and live highlighting.',
  },
  {
    id: 'application',
    label: 'Application',
    description:
      'App-shell sidebars and full-featured data tables built on Rubric primitives and TanStack Table.',
  },
];
