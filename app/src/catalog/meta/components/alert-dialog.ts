import type { CatalogItemMeta } from '../../catalog-types.ts';

export const ALERT_DIALOG_META: CatalogItemMeta = {
  slug: 'alert-dialog',
  title: 'Alert Dialog',
  kind: 'component',
  group: 'overlays',
  summary:
    'Motion-bridged confirmation dialog built on Base UI AlertDialog requiring explicit action or cancellation.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'destructive',
      title: 'Destructive Confirmation',
      description: 'Blocks accidental dismissal and highlights the destructive action clearly.',
      code: `import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

export function AlertDialogExample() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>Delete key</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Revoke API key?</AlertDialogTitle>
          <AlertDialogDescription>Clients using this key will immediately fail.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Revoke</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}`,
    },
    {
      id: 'standard',
      title: 'Standard Confirmation',
      description: 'Neutral confirmation prompt for reversible workflows.',
      code: `import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

export function AlertDialogStandardExample() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Publish</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Publish changes?</AlertDialogTitle>
          <AlertDialogDescription>The updated tokens will go live immediately.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Back</AlertDialogCancel>
          <AlertDialogAction>Publish</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'AlertDialog',
      description: 'Root container bridging Base UI AlertDialog and Motion.',
      props: [
        { name: 'open', type: 'boolean', description: 'Controlled open state.' },
        { name: 'defaultOpen', type: 'boolean', description: 'Initial uncontrolled state.' },
      ],
    },
    {
      name: 'AlertDialogTrigger',
      description: 'Opens the confirmation dialog.',
      props: [
        {
          name: 'render',
          type: 'ReactElement | function',
          description: 'Polymorphic trigger element.',
        },
      ],
    },
    {
      name: 'AlertDialogPortal',
      description: 'Portal wrapping AnimatePresence exit handling.',
      props: [
        { name: 'keepMounted', type: 'boolean', description: 'Keep DOM mounted while closed.' },
      ],
    },
    {
      name: 'AlertDialogOverlay',
      description: 'Backdrop fading with RUBRIC_MOTION.fade.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'AlertDialogContent',
      description: 'Centered modal panel with spring entrance/exit.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'AlertDialogHeader',
      description: 'Header wrapper for title and description.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'AlertDialogFooter',
      description: 'Responsive action row reversing order on mobile.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'AlertDialogTitle',
      description: 'Accessible dialog title.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'AlertDialogDescription',
      description: 'Accessible dialog description.',
      props: [{ name: 'className', type: 'string | function', description: 'Additional classes.' }],
    },
    {
      name: 'AlertDialogAction',
      description: 'Primary confirmation button closing dialog.',
      props: [
        {
          name: 'variant',
          type: "ButtonProps['variant']",
          defaultValue: "'default'",
          description: 'Semantic button variant.',
        },
      ],
    },
    {
      name: 'AlertDialogCancel',
      description: 'Outline cancel button closing dialog.',
      props: [
        {
          name: 'variant',
          type: "ButtonProps['variant']",
          defaultValue: "'outline'",
          description: 'Semantic button variant.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['alertdialog'],
    ariaNotes: [
      'Wires aria-labelledby and aria-describedby automatically; omits default outside-click dismissal.',
    ],
    keyboard: [
      { key: 'Tab', behavior: 'Cycles focus strictly within dialog controls.' },
      { key: 'Escape', behavior: 'Dismisses dialog safely.' },
    ],
    focusAndMotion: ['Uses RUBRIC_MOTION.fade and snappy presets honoring prefers-reduced-motion.'],
    narrowScreenNotes: ['Caps height at calc(100dvh - 2rem) with internal vertical scrolling.'],
  },
};
