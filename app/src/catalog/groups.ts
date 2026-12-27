import type { BlockSceneId, CatalogGroupSpec, ComponentGroupId } from './catalog-types.ts';

export const COMPONENT_GROUPS: readonly (CatalogGroupSpec & { readonly id: ComponentGroupId })[] = [
  {
    id: 'actions-feedback',
    label: 'Actions & Feedback',
    description:
      'Action triggers, status labels, inline and dismissible banners, loading placeholders, and keycaps.',
  },
  {
    id: 'form-controls',
    label: 'Form Controls',
    description:
      'Density-bound text and numeric inputs, drill-down filter menus, multi-line fields, switches, and radio groups.',
  },
  {
    id: 'layout-data',
    label: 'Layout & Data',
    description: 'Surface containers, structural dividers, tabular data, and custom scroll areas.',
  },
  {
    id: 'navigation-disclosure',
    label: 'Navigation & Disclosure',
    description:
      'Animated disclosure panels, tab switchers, segmented controls, and multi-step progression steppers.',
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
      'Prompt composers, status pills, thinking disclosures, tool calls, citations, message actions, model pickers, traces, and questionnaires.',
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
