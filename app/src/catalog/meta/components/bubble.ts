import type { CatalogItemMeta } from '../../catalog-types.ts';

export const BUBBLE_META: CatalogItemMeta = {
  slug: 'bubble',
  title: 'Bubble',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Directional chat bubble container, stacked group, OKLCH content variants, and reaction pill row for conversation threads.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Conversation Thread',
      description: 'Start-aligned assistant bubbles paired with an end-aligned user bubble.',
      code: `import { Bubble, BubbleContent, BubbleGroup } from '@/components/ui/bubble';

export function BubbleExample() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <BubbleGroup side="start">
        <Bubble side="start">
          <BubbleContent variant="muted" side="start">
            Checks passed on all 76 registry items.
          </BubbleContent>
        </Bubble>
      </BubbleGroup>
      <BubbleGroup side="end">
        <Bubble side="end">
          <BubbleContent variant="default" side="end">
            Ship the AI conversation primitives next.
          </BubbleContent>
        </Bubble>
      </BubbleGroup>
    </div>
  );
}`,
    },
    {
      id: 'reactions',
      title: 'Outline & Reactions',
      description: 'Outlined bubble paired with compact tabular reaction counters.',
      code: `import { Bubble, BubbleContent, BubbleReactions } from '@/components/ui/bubble';

export function BubbleReactionsExample() {
  return (
    <Bubble side="start" className="max-w-md">
      <BubbleContent variant="outline" side="start">
        Drafted seven zero-dependency conversation components using Rubric tokens.
      </BubbleContent>
      <BubbleReactions>
        <button type="button">+1 3</button>
        <button type="button">Ship 2</button>
      </BubbleReactions>
    </Bubble>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Bubble',
      description: 'Polymorphic single-bubble wrapper using Base UI useRender.',
      props: [
        {
          name: 'side',
          type: "'start' | 'end'",
          defaultValue: "'start'",
          description: 'Aligns bubble to the leading or trailing edge.',
        },
      ],
    },
    {
      name: 'BubbleGroup',
      description: 'Stacks consecutive bubbles from the same sender.',
      props: [
        {
          name: 'side',
          type: "'start' | 'end'",
          defaultValue: "'start'",
          description: 'Alignment for grouped bubbles.',
        },
      ],
    },
    {
      name: 'BubbleContent',
      description: 'Rounded message body with tightened tail corner per side.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'muted' | 'outline'",
          defaultValue: "'muted'",
          description: 'Semantic OKLCH surface treatment.',
        },
        {
          name: 'side',
          type: "'start' | 'end'",
          defaultValue: "'start'",
          description: 'Adjusts bottom corner radius for speech direction.',
        },
      ],
    },
    { name: 'BubbleReactions', description: 'Grouped row of pill reaction buttons.', props: [] },
  ],
  accessibility: {
    roles: ['group', 'button'],
    ariaNotes: ['BubbleReactions exposes role="group" with aria-label="Message reactions".'],
    keyboard: [{ key: 'Tab', behavior: 'Focuses interactive reaction buttons.' }],
    focusAndMotion: ['Static surface with break-words wrapping and clean focus styling.'],
    narrowScreenNotes: [
      'Constrains bubbles to max-w-full so long tokens wrap inside narrow panes.',
    ],
  },
};
