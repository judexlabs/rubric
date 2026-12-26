import type { CatalogItemMeta } from '../../catalog-types.ts';

export const TABS_META: CatalogItemMeta = {
  slug: 'tabs',
  title: 'Tabs',
  kind: 'component',
  group: 'navigation-disclosure',
  summary:
    'Accessible tab panel switcher built on Base UI Tabs with a per-instance layoutId spring active indicator and horizontally scrollable tab lists.',
  previewMode: 'container',
  examples: [
    {
      id: 'horizontal-tabs',
      title: 'Horizontal Tabs',
      description:
        'Default horizontal tab list with a spring-driven background pill that tracks the active tab per instance.',
      code: `import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TabsHorizontalExample() {
  return (
    <Tabs defaultValue="overview">
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="tokens">Tokens</TabsTrigger>
        <TabsTrigger value="usage">Usage</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" className="pt-2 text-muted-foreground">
        Pure neutral OKLCH surfaces with tactile spring indicator motion.
      </TabsContent>
      <TabsContent value="tokens" className="pt-2 text-muted-foreground">
        Control heights bind to --control-h-md and respond to compact density.
      </TabsContent>
      <TabsContent value="usage" className="pt-2 text-muted-foreground">
        Pass keepMounted on TabsContent when preserving form state across switches.
      </TabsContent>
    </Tabs>
  );
}`,
    },
    {
      id: 'vertical-tabs',
      title: 'Vertical Orientation',
      description:
        'Setting orientation="vertical" stacks the tab list alongside the active panel for settings views.',
      code: `import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function TabsVerticalExample() {
  return (
    <Tabs defaultValue="general" orientation="vertical" className="gap-4">
      <TabsList className="w-40">
        <TabsTrigger value="general">General</TabsTrigger>
        <TabsTrigger value="appearance">Appearance</TabsTrigger>
        <TabsTrigger value="shortcuts">Shortcuts</TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="rounded-lg border border-border p-4">
        Workspace name, default locale, and registry base URL.
      </TabsContent>
      <TabsContent value="appearance" className="rounded-lg border border-border p-4">
        Neutral or Paper theme preset and comfortable/compact density.
      </TabsContent>
      <TabsContent value="shortcuts" className="rounded-lg border border-border p-4">
        Configure keyboard shortcuts for command and search dialogs.
      </TabsContent>
    </Tabs>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Tabs',
      description:
        'Root tabs container providing a unique React useId layoutId context for the animated active indicator.',
      inherits: 'TabsPrimitive.Root.Props (@base-ui/react/tabs)',
      props: [
        {
          name: 'defaultValue',
          type: 'string | number | null',
          description: 'Initial active tab value in uncontrolled mode.',
        },
        {
          name: 'value',
          type: 'string | number | null',
          description: 'Controlled active tab value.',
        },
        {
          name: 'onValueChange',
          type: '(value: unknown, eventDetails: TabsPrimitive.Root.ChangeEventDetails) => void',
          description: 'Callback fired when the selected tab changes.',
        },
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description: 'Controls layout direction and arrow-key navigation axis.',
        },
        {
          name: 'className',
          type: 'string | ((state: TabsPrimitive.Root.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'TabsList',
      description:
        'Container for tab triggers with muted surface framing and horizontal scroll support on narrow screens.',
      inherits: 'TabsPrimitive.List.Props (@base-ui/react/tabs)',
      props: [
        {
          name: 'activateOnFocus',
          type: 'boolean',
          defaultValue: 'false',
          description: 'When true, moving keyboard focus immediately activates the focused tab.',
        },
        {
          name: 'loopFocus',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Wraps keyboard focus from the last tab back to the first.',
        },
        {
          name: 'className',
          type: 'string | ((state: TabsPrimitive.List.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'TabsTrigger',
      description:
        'Interactive tab button that renders a shared-layout spring indicator when active (unless a custom render prop is supplied).',
      inherits: 'TabsPrimitive.Tab.Props (@base-ui/react/tabs)',
      props: [
        {
          name: 'value',
          type: 'string | number',
          description: 'Unique value associating this trigger with its matching TabsContent panel.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Prevents activation and dims the trigger.',
        },
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description:
            'Custom host element override; bypasses the default spring indicator wrapper.',
        },
        {
          name: 'className',
          type: 'string | ((state: TabsPrimitive.Tab.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'TabsContent',
      description: 'Tab panel region linked to its corresponding TabsTrigger.',
      inherits: 'TabsPrimitive.Panel.Props (@base-ui/react/tabs)',
      props: [
        {
          name: 'value',
          type: 'string | number',
          description: 'Matches the TabsTrigger value that reveals this panel.',
        },
        {
          name: 'keepMounted',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Keeps the panel mounted in the DOM while inactive.',
        },
        {
          name: 'className',
          type: 'string | ((state: TabsPrimitive.Panel.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['tablist (TabsList)', 'tab (TabsTrigger)', 'tabpanel (TabsContent)'],
    ariaNotes: [
      'Base UI wires aria-controls, aria-labelledby, aria-selected, and aria-orientation automatically.',
      'The animated indicator span carries aria-hidden="true" and pointer-events-none so it never interferes with screen readers or clicks.',
    ],
    keyboard: [
      { key: 'ArrowLeft / ArrowRight', behavior: 'Moves focus between horizontal tabs.' },
      { key: 'ArrowUp / ArrowDown', behavior: 'Moves focus between vertical tabs.' },
      { key: 'Home / End', behavior: 'Jumps focus to the first or last enabled tab.' },
      {
        key: 'Enter / Space',
        behavior: 'Activates the focused tab when activateOnFocus is false.',
      },
    ],
    focusAndMotion: [
      'Active pill animates with RUBRIC_MOTION.tactile via useRubricTransition, collapsing to instant under prefers-reduced-motion.',
      'Each Tabs root generates an isolated layoutId via useId() so multiple tab groups on the same page never cross-animate.',
    ],
    narrowScreenNotes: [
      'Horizontal TabsList applies max-w-full overflow-x-auto with rubric-scroll and shrink-0 triggers so long tab rows scroll cleanly without overflowing the viewport.',
    ],
  },
};
