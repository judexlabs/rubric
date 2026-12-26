import type { CatalogItemMeta } from '../../catalog-types.ts';

export const ALERT_META: CatalogItemMeta = {
  slug: 'alert',
  title: 'Alert',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Accessible status callout banner with automatic icon-column grid layout and four semantic OKLCH variants.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Default & Status Variants',
      description:
        'Alerts automatically reserve a leading column when a direct SVG icon child is present.',
      code: `import { CheckCircle2, Info } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function AlertVariantsExample() {
  return (
    <div className="grid gap-3">
      <Alert>
        <Info />
        <AlertTitle>Registry tokens loaded</AlertTitle>
        <AlertDescription>
          Semantic OKLCH variables apply automatically to light and dark surfaces.
        </AlertDescription>
      </Alert>
      <Alert variant="success">
        <CheckCircle2 />
        <AlertTitle>Build verified</AlertTitle>
        <AlertDescription>
          All compiled registry manifests match source files byte-for-byte.
        </AlertDescription>
      </Alert>
    </div>
  );
}`,
    },
    {
      id: 'warning-and-destructive',
      title: 'Warning & Destructive',
      description:
        'Use warning for reversible caution notices and destructive for blocking errors.',
      code: `import { AlertCircle, AlertTriangle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export function AlertSeverityExample() {
  return (
    <div className="grid gap-3">
      <Alert variant="warning">
        <AlertTriangle />
        <AlertTitle>Density override active</AlertTitle>
        <AlertDescription>
          Compact mode reduces default control heights by 4px to 6px.
        </AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <AlertCircle />
        <AlertTitle>Missing registry dependency</AlertTitle>
        <AlertDescription>
          Add @rubric/motion to registryDependencies before publishing.
        </AlertDescription>
      </Alert>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Alert',
      description: 'Root banner container with role="alert" and responsive icon-column grid.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'variant',
          type: "'default' | 'destructive' | 'success' | 'warning'",
          defaultValue: "'default'",
          description: 'Semantic border, background tint, and icon color variant.',
        },
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
    {
      name: 'AlertTitle',
      description: 'Concise heading placed in the second grid column alongside an optional icon.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
    {
      name: 'AlertDescription',
      description: 'Supporting body copy placed beneath AlertTitle with muted foreground styling.',
      inherits: "React.ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['role="alert" (live region for important status messages)'],
    ariaNotes: [
      'Alert renders role="alert" by default; override role to "status" or "note" for static non-urgent banners if announcements should be suppressed.',
      'Leading icons inherit variant color and should be treated as decorative when AlertTitle conveys severity.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior:
          'Alert container is non-focusable; any links or buttons inside AlertDescription remain in normal tab order.',
      },
    ],
    focusAndMotion: [
      'Renders statically with zero entrance animation so urgent feedback appears immediately.',
    ],
    narrowScreenNotes: [
      'Uses w-full and grid-cols-[auto_1fr] when an icon is present so text wraps cleanly without horizontal overflow.',
    ],
  },
};
