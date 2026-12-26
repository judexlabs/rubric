import type { CatalogItemMeta } from '../../catalog-types.ts';

export const POPOVER_META: CatalogItemMeta = {
  slug: 'popover',
  title: 'Popover',
  kind: 'component',
  group: 'overlays',
  summary:
    'Motion-bridged anchored popover built on Base UI Popover with side-aware spring entrance, preserved exit coordinates, and accessible title/description slots.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'anchored-popover',
      title: 'Anchored Popover',
      description: 'Compact non-modal floating surface with title, description, and close control.',
      code: `import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

export function PopoverBasicExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Registry info</PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Zero-dependency CSS</PopoverTitle>
        <PopoverDescription>
          Installs standalone OKLCH tokens without tw-animate-css or radix-ui.
        </PopoverDescription>
        <div className="flex justify-end">
          <PopoverClose render={<Button size="sm" variant="secondary" />}>Dismiss</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  );
}`,
    },
    {
      id: 'positioned-popover',
      title: 'Side & Alignment',
      description:
        'Configure side, align, and sideOffset to anchor popovers around dense toolbars.',
      code: `import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover';

export function PopoverSideExample() {
  return (
    <Popover>
      <PopoverTrigger render={<Button size="sm" variant="ghost" />}>Inspect spacing</PopoverTrigger>
      <PopoverContent side="top" align="end" sideOffset={8}>
        <PopoverTitle>Control density</PopoverTitle>
        <PopoverDescription>
          Switch data-density="compact" on any container to tighten control heights.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Popover',
      description:
        'Root popover controller bridging Base UI open state with Motion AnimatePresence.',
      inherits: 'PopoverPrimitive.Root.Props<Payload> (@base-ui/react/popover)',
      props: [
        {
          name: 'open',
          type: 'boolean',
          description: 'Controlled open state of the popover.',
        },
        {
          name: 'defaultOpen',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Initial open state in uncontrolled mode.',
        },
        {
          name: 'onOpenChange',
          type: '(open: boolean, eventDetails: PopoverPrimitive.Root.ChangeEventDetails) => void',
          description: 'Fired when the popover opens or closes.',
        },
        {
          name: 'actionsRef',
          type: 'RefObject<PopoverPrimitive.Root.Actions | null>',
          description: 'Imperative handle exposing close() and unmount().',
        },
      ],
    },
    {
      name: 'PopoverTrigger',
      description: 'Anchor trigger element that toggles the popover.',
      inherits: 'PopoverPrimitive.Trigger.Props (@base-ui/react/popover)',
      props: [
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description: 'Polymorphic render prop for pairing with Button.',
        },
      ],
    },
    {
      name: 'PopoverContent',
      description:
        'Floating popover panel with collision padding, 288px default width, and side-aware spring transitions.',
      inherits: 'PopoverPrimitive.Popup.Props (@base-ui/react/popover)',
      props: [
        {
          name: 'align',
          type: "'start' | 'center' | 'end'",
          defaultValue: "'center'",
          description: 'Alignment relative to the anchor trigger.',
        },
        {
          name: 'alignOffset',
          type: 'number',
          defaultValue: '0',
          description: 'Pixel offset along the alignment axis.',
        },
        {
          name: 'side',
          type: "'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'",
          defaultValue: "'bottom'",
          description: 'Preferred side of the trigger to open against.',
        },
        {
          name: 'sideOffset',
          type: 'number',
          defaultValue: '4',
          description: 'Distance in pixels between trigger and popover.',
        },
      ],
    },
    {
      name: 'PopoverTitle',
      description: 'Accessible heading linked to the popover popup.',
      inherits: 'PopoverPrimitive.Title.Props (@base-ui/react/popover)',
      props: [
        {
          name: 'className',
          type: 'string | ((state: PopoverPrimitive.Title.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'PopoverDescription',
      description: 'Supporting text linked via aria-describedby.',
      inherits: 'PopoverPrimitive.Description.Props (@base-ui/react/popover)',
      props: [
        {
          name: 'className',
          type: 'string | ((state: PopoverPrimitive.Description.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'PopoverClose',
      description: 'Control inside the popover that closes it.',
      inherits: 'PopoverPrimitive.Close.Props (@base-ui/react/popover)',
      props: [
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description: 'Polymorphic render prop for rendering a Rubric Button.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['dialog (non-modal popover popup managed by Base UI Popover)'],
    ariaNotes: [
      'Base UI wires aria-expanded, aria-controls, aria-labelledby (PopoverTitle), and aria-describedby (PopoverDescription).',
      'Outside click and Escape dismiss the popover without trapping background scrolling.',
    ],
    keyboard: [
      { key: 'Enter / Space', behavior: 'Toggles the popover when trigger is focused.' },
      { key: 'Escape', behavior: 'Closes the popover and returns focus to PopoverTrigger.' },
      { key: 'Tab', behavior: 'Moves focus into interactive elements inside the popover.' },
    ],
    focusAndMotion: [
      'Uses RUBRIC_MOTION.snappy with a 4px side-aware offset and caches the last positioner style during exit to prevent jump-to-origin glitches.',
      'Honors prefers-reduced-motion via useRubricTransition.',
    ],
    narrowScreenNotes: [
      'Width clamps to max-w-[min(18rem,var(--available-width))] and height to max-h-[var(--available-height)] with 8px collision padding.',
    ],
  },
};
