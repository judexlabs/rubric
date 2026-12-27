import type { CatalogItemMeta } from '../../catalog-types.ts';

export const HOVER_CARD_META: CatalogItemMeta = {
  slug: 'hover-card',
  title: 'Hover Card',
  kind: 'component',
  group: 'overlays',
  summary:
    'Motion-bridged rich preview card triggered on hover or focus, built on Base UI PreviewCard.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'profile',
      title: 'Profile Preview',
      description: 'Displays repository or author details when hovering a trigger link.',
      code: `import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

export function HoverCardExample() {
  return (
    <HoverCard>
      <HoverCardTrigger href="#rubric" className="underline underline-offset-4">
        @rubric
      </HoverCardTrigger>
      <HoverCardContent>
        <p className="font-semibold">Rubric UI</p>
        <p className="text-xs text-muted-foreground">Standalone React 19 primitives on Base UI and Motion.</p>
      </HoverCardContent>
    </HoverCard>
  );
}`,
    },
    {
      id: 'side',
      title: 'Top Placement',
      description: 'Position cards on any side with side-aware spring entrance.',
      code: `import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

export function HoverCardTopExample() {
  return (
    <HoverCard>
      <HoverCardTrigger href="#tokens" className="underline underline-offset-4">
        OKLCH tokens
      </HoverCardTrigger>
      <HoverCardContent side="top" align="start">
        <p className="text-xs text-muted-foreground">Perceptually uniform light and dark scales.</p>
      </HoverCardContent>
    </HoverCard>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'HoverCard',
      description: 'Root container bridging Base UI PreviewCard and Motion.',
      props: [
        { name: 'open', type: 'boolean', description: 'Controlled open state.' },
        { name: 'defaultOpen', type: 'boolean', description: 'Initial uncontrolled state.' },
      ],
    },
    {
      name: 'HoverCardTrigger',
      description: 'Interactive link/trigger activating preview.',
      props: [{ name: 'delay', type: 'number', description: 'Hover open delay in ms.' }],
    },
    {
      name: 'HoverCardContent',
      description: 'Motion-bridged floating card surface.',
      props: [
        {
          name: 'side',
          type: "'top' | 'bottom' | 'left' | 'right'",
          defaultValue: "'bottom'",
          description: 'Preferred side.',
        },
        {
          name: 'align',
          type: "'start' | 'center' | 'end'",
          defaultValue: "'center'",
          description: 'Cross-axis alignment.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['link (trigger) with floating non-modal preview'],
    ariaNotes: [
      'Triggered on both pointer hover and keyboard focus so touch/keyboard users are not excluded.',
    ],
    keyboard: [{ key: 'Escape', behavior: 'Dismisses the open preview card.' }],
    focusAndMotion: ['Side-aware RUBRIC_MOTION.snappy animation preserving coordinates mid-exit.'],
    narrowScreenNotes: ['Constrains width to min(18rem, var(--available-width)).'],
  },
};
