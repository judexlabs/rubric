import type { CatalogItemMeta } from '../../catalog-types.ts';

export const ACCORDION_META: CatalogItemMeta = {
  slug: 'accordion',
  title: 'Accordion',
  kind: 'component',
  group: 'navigation-disclosure',
  summary:
    'Vertically stacked disclosure sections built on Base UI Accordion with Motion height transitions and rotating chevrons.',
  previewMode: 'container',
  examples: [
    {
      id: 'single',
      title: 'Single Open Item',
      description: 'Default accordion allowing one section open at a time.',
      code: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export function AccordionSingleExample() {
  return (
    <Accordion defaultValue={['install']} className="w-full max-w-md">
      <AccordionItem value="install">
        <AccordionTrigger>How do I install Rubric?</AccordionTrigger>
        <AccordionContent>Add the @rubric namespace to components.json and run shadcn add.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="deps">
        <AccordionTrigger>Does it depend on Radix UI?</AccordionTrigger>
        <AccordionContent>No. Every interactive primitive builds directly on @base-ui/react.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}`,
    },
    {
      id: 'multiple',
      title: 'Multiple Open Items',
      description: 'Enable multiple so several sections stay expanded simultaneously.',
      code: `import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export function AccordionMultipleExample() {
  return (
    <Accordion multiple defaultValue={['a', 'b']} className="w-full max-w-md">
      <AccordionItem value="a">
        <AccordionTrigger>OKLCH Tokens</AccordionTrigger>
        <AccordionContent>Pure neutral light and dark surfaces with optional Paper preset.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b">
        <AccordionTrigger>Reduced Motion</AccordionTrigger>
        <AccordionContent>All spring animations collapse automatically under reduced motion.</AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Accordion',
      description: 'Root container built on @base-ui/react/accordion.',
      props: [
        {
          name: 'multiple',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Allows multiple panels open simultaneously.',
        },
        { name: 'value', type: 'readonly unknown[]', description: 'Controlled open item values.' },
        {
          name: 'defaultValue',
          type: 'readonly unknown[]',
          description: 'Initial open item values.',
        },
      ],
    },
    {
      name: 'AccordionItem',
      description: 'Individual disclosure row.',
      props: [
        { name: 'value', type: 'unknown', description: 'Unique identifier for this item.' },
        { name: 'disabled', type: 'boolean', description: 'Prevents toggling this item.' },
      ],
    },
    {
      name: 'AccordionTrigger',
      description: 'Heading button toggling its paired panel.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'AccordionContent',
      description: 'Motion-animated collapsible panel.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
  ],
  accessibility: {
    roles: ['heading + button (AccordionTrigger)', 'region (AccordionContent)'],
    ariaNotes: ['Base UI wires aria-expanded, aria-controls, and inert on collapsed panels.'],
    keyboard: [
      { key: 'Enter / Space', behavior: 'Toggles the focused accordion panel.' },
      {
        key: 'Tab',
        behavior: 'Moves focus between accordion triggers and interactive panel contents.',
      },
    ],
    focusAndMotion: [
      'Height/opacity animate via RUBRIC_MOTION.snappy and fade; chevron rotates explicitly via transform.',
    ],
    narrowScreenNotes: [
      'Full-width fluid layout with min-w-0 safety and balanced trigger wrapping.',
    ],
  },
};
