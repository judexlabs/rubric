import type { CatalogItemMeta } from '../../catalog-types.ts';

export const TOOLTIP_META: CatalogItemMeta = {
  slug: 'tooltip',
  title: 'Tooltip',
  kind: 'component',
  group: 'overlays',
  summary:
    'Motion-bridged tooltip built on Base UI Tooltip with zero-delay provider defaults, inverted high-contrast surface, and side-aware spring entrance and exit.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'icon-button-tooltip',
      title: 'Icon Action Tooltip',
      description:
        'Wrap a toolbar in TooltipProvider so hover and keyboard focus reveal concise action hints.',
      code: `import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function TooltipBasicExample() {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Copy token" />}>
          <Copy />
        </TooltipTrigger>
        <TooltipContent>Copy OKLCH value</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}`,
    },
    {
      id: 'tooltip-sides',
      title: 'Placement Sides',
      description:
        'Tooltips default to side="top" and automatically flip with 8px collision padding when near viewport edges.',
      code: `import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

export function TooltipPlacementExample() {
  return (
    <TooltipProvider delay={150}>
      <div className="flex flex-wrap gap-2">
        <Tooltip>
          <TooltipTrigger render={<Button variant="secondary" size="sm" />}>Top</TooltipTrigger>
          <TooltipContent side="top">Opens above</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger render={<Button variant="secondary" size="sm" />}>Bottom</TooltipTrigger>
          <TooltipContent side="bottom">Opens below</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'TooltipProvider',
      description:
        'Shared delay coordinator for sibling tooltips, defaulting to delay={0} for immediate feedback.',
      inherits: 'TooltipPrimitive.Provider.Props (@base-ui/react/tooltip)',
      props: [
        {
          name: 'delay',
          type: 'number',
          defaultValue: '0',
          description: 'Milliseconds before opening the first tooltip on hover.',
        },
        {
          name: 'closeDelay',
          type: 'number',
          description: 'Milliseconds before closing after pointer leaves.',
        },
      ],
    },
    {
      name: 'Tooltip',
      description:
        'Root tooltip controller bridging Base UI open state with Motion AnimatePresence.',
      inherits: 'TooltipPrimitive.Root.Props<Payload> (@base-ui/react/tooltip)',
      props: [
        {
          name: 'open',
          type: 'boolean',
          description: 'Controlled open state of the tooltip.',
        },
        {
          name: 'defaultOpen',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Initial open state in uncontrolled mode.',
        },
        {
          name: 'onOpenChange',
          type: '(open: boolean, eventDetails: TooltipPrimitive.Root.ChangeEventDetails) => void',
          description: 'Callback fired when the tooltip opens or closes.',
        },
        {
          name: 'actionsRef',
          type: 'RefObject<TooltipPrimitive.Root.Actions | null>',
          description: 'Imperative handle exposing close() and unmount().',
        },
      ],
    },
    {
      name: 'TooltipTrigger',
      description: 'Focusable control that triggers the tooltip on hover or keyboard focus.',
      inherits: 'TooltipPrimitive.Trigger.Props (@base-ui/react/tooltip)',
      props: [
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description: 'Polymorphic render prop for pairing with Button or interactive controls.',
        },
      ],
    },
    {
      name: 'TooltipContent',
      description:
        'High-contrast inverted tooltip bubble with side-aware spring entrance and exit.',
      inherits: 'TooltipPrimitive.Popup.Props (@base-ui/react/tooltip)',
      props: [
        {
          name: 'side',
          type: "'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'",
          defaultValue: "'top'",
          description: 'Preferred placement relative to the trigger.',
        },
        {
          name: 'sideOffset',
          type: 'number',
          defaultValue: '4',
          description: 'Pixel gap between trigger and tooltip bubble.',
        },
        {
          name: 'align',
          type: "'start' | 'center' | 'end'",
          defaultValue: "'center'",
          description: 'Alignment along the trigger edge.',
        },
        {
          name: 'alignOffset',
          type: 'number',
          defaultValue: '0',
          description: 'Pixel offset along the alignment axis.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['tooltip (TooltipContent explicitly sets role="tooltip")'],
    ariaNotes: [
      'Never place essential interactive controls inside TooltipContent; use Popover for interactive content.',
      'Trigger elements should still have accessible names (such as aria-label on icon buttons) for touch and screen reader users.',
    ],
    keyboard: [
      { key: 'Tab', behavior: 'Focuses the trigger and reveals the tooltip.' },
      { key: 'Escape', behavior: 'Dismisses the open tooltip immediately.' },
    ],
    focusAndMotion: [
      'Uses RUBRIC_MOTION.snappy with a 4px side-aware offset and freezes last positioner coordinates during exit.',
      'Reduced motion disables spring travel while keeping instant reveal and dismissal.',
    ],
    narrowScreenNotes: [
      'Clamps width to max-w-[min(20rem,var(--available-width))] with text-balance and 8px collision padding.',
    ],
  },
};
