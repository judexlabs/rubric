import type { CatalogItemMeta } from '../../catalog-types.ts';

export const COLLAPSIBLE_META: CatalogItemMeta = {
  slug: 'collapsible',
  title: 'Collapsible',
  kind: 'component',
  group: 'navigation-disclosure',
  summary:
    'Height-and-opacity animated disclosure built on Base UI Collapsible with transparent controlled/uncontrolled state bridging and hiddenUntilFound support.',
  previewMode: 'container',
  examples: [
    {
      id: 'basic-disclosure',
      title: 'Basic Disclosure',
      description: 'Uncontrolled collapsible section animating height with snappy spring physics.',
      code: `import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

export function CollapsibleBasicExample() {
  return (
    <Collapsible className="w-full max-w-md rounded-lg border border-border bg-card">
      <CollapsibleTrigger
        render={
          <Button
            variant="ghost"
            className="w-full justify-between rounded-lg px-4 py-2.5"
          />
        }
      >
        <span>Registry dependencies (3)</span>
        <ChevronDown className="size-4 text-muted-foreground" />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t border-border px-4 py-3 text-sm text-muted-foreground">
        Installs @rubric/utils, @rubric/motion, and @rubric/button automatically.
      </CollapsibleContent>
    </Collapsible>
  );
}`,
    },
    {
      id: 'keep-mounted-and-controlled',
      title: 'Controlled & Keep Mounted',
      description:
        'Controlled open state with keepMounted preserving inner DOM state while closed and marking closed content inert.',
      code: `import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

export function CollapsibleControlledExample() {
  const [open, setOpen] = useState(true);

  return (
    <Collapsible open={open} onOpenChange={setOpen} className="w-full max-w-md space-y-2">
      <CollapsibleTrigger render={<Button variant="outline" size="sm" />}>
        {open ? 'Hide build flags' : 'Show build flags'}
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted className="rounded-lg border border-border p-3 text-sm">
        <code className="font-mono text-xs">vp check --deny-warnings</code>
      </CollapsibleContent>
    </Collapsible>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Collapsible',
      description:
        'Root disclosure component bridging Base UI state into OverlayOpenProvider so exit animations work in both controlled and uncontrolled usage.',
      inherits: 'CollapsiblePrimitive.Root.Props (@base-ui/react/collapsible)',
      props: [
        {
          name: 'open',
          type: 'boolean',
          description: 'Controlled open state of the disclosure panel.',
        },
        {
          name: 'defaultOpen',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Initial open state in uncontrolled mode.',
        },
        {
          name: 'onOpenChange',
          type: '(open: boolean, eventDetails: CollapsiblePrimitive.Root.ChangeEventDetails) => void',
          description:
            'Fired when the panel toggles; calling eventDetails.cancel() aborts the state update.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Prevents toggling via the trigger.',
        },
      ],
    },
    {
      name: 'CollapsibleTrigger',
      description: 'Button trigger that toggles the collapsible panel.',
      inherits: 'CollapsiblePrimitive.Trigger.Props (@base-ui/react/collapsible)',
      props: [
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description:
            'Polymorphic render prop for styling with Button or custom trigger elements.',
        },
        {
          name: 'className',
          type: 'string | ((state: CollapsiblePrimitive.Trigger.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'CollapsibleContent',
      description:
        'Animated disclosure panel supporting AnimatePresence unmounting, keepMounted inert hiding, and browser find-in-page hiddenUntilFound.',
      inherits: 'CollapsiblePrimitive.Panel.Props (@base-ui/react/collapsible)',
      props: [
        {
          name: 'keepMounted',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Retains the panel in the DOM while closed, applying aria-hidden and inert after exit.',
        },
        {
          name: 'hiddenUntilFound',
          type: 'boolean',
          defaultValue: 'false',
          description:
            'Sets hidden="until-found" once the exit animation finishes so browser find-in-page can auto-expand matching text.',
        },
        {
          name: 'className',
          type: 'string | ((state: CollapsiblePrimitive.Panel.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['button (CollapsibleTrigger)', 'disclosure region (CollapsibleContent)'],
    ariaNotes: [
      'Base UI synchronizes aria-expanded and aria-controls between trigger and panel.',
      'When keepMounted is true (without hiddenUntilFound), closed content receives aria-hidden and inert so tab focus cannot enter collapsed descendants.',
      'When hiddenUntilFound is true, hidden="until-found" is applied only after Motion completes its exit animation.',
    ],
    keyboard: [
      { key: 'Enter', behavior: 'Toggles the collapsible panel when trigger has focus.' },
      { key: 'Space', behavior: 'Toggles the collapsible panel when trigger has focus.' },
    ],
    focusAndMotion: [
      'Animates height with RUBRIC_MOTION.snappy and opacity with RUBRIC_MOTION.fade via useRubricTransition.',
      'Respects prefers-reduced-motion by snapping height and opacity without spring overshoot.',
    ],
    narrowScreenNotes: [
      'Panel applies overflow-hidden during height interpolation; avoid fixed pixel widths inside disclosure bodies on narrow screens.',
    ],
  },
};
