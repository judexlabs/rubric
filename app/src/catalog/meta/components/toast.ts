import type { CatalogItemMeta } from '../../catalog-types.ts';

export const TOAST_META: CatalogItemMeta = {
  slug: 'toast',
  title: 'Toast',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Succinct temporary notifications built directly on Base UI Toast with semantic OKLCH tones and zero third-party toast libraries.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'tones',
      title: 'Semantic Toasts',
      description:
        'Trigger default, success, warning, and destructive toasts from the global manager.',
      code: `import { Button } from '@/components/ui/button';
import { Toaster, toast } from '@/components/ui/toast';

export function ToastTonesExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <Toaster />
      <Button onClick={() => toast.add({ title: 'Registry synced', type: 'success' })}>Success</Button>
      <Button variant="outline" onClick={() => toast.add({ title: 'Rate limit near', type: 'warning' })}>Warning</Button>
      <Button variant="destructive" onClick={() => toast.add({ title: 'Deploy failed', type: 'destructive' })}>Error</Button>
    </div>
  );
}`,
    },
    {
      id: 'with-action',
      title: 'With Action Button',
      description: 'Include an interactive action and close button inside a toast.',
      code: `import { Button } from '@/components/ui/button';
import { Toaster, toast } from '@/components/ui/toast';

export function ToastActionExample() {
  return (
    <div>
      <Toaster />
      <Button
        variant="outline"
        onClick={() =>
          toast.add({
            title: 'Archived item',
            description: 'Moved to trash.',
            actionProps: { children: 'Undo', onClick: () => {} },
          })
        }
      >
        Archive
      </Button>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Toaster',
      description: 'Pre-wired viewport and toast list renderer.',
      props: [
        {
          name: 'toastManager',
          type: 'ToastManager',
          defaultValue: 'toast',
          description: 'Manager instance.',
        },
        { name: 'timeout', type: 'number', defaultValue: '5000', description: 'Auto-dismiss ms.' },
        { name: 'limit', type: 'number', defaultValue: '4', description: 'Max visible toasts.' },
      ],
    },
    {
      name: 'toast',
      description: 'Default singleton manager created via createToastManager().',
      props: [],
    },
    {
      name: 'createToastManager',
      description: 'Creates an isolated Base UI toast manager.',
      props: [],
    },
    {
      name: 'useToastManager',
      description: 'Hook returning active toasts and control methods.',
      props: [],
    },
    {
      name: 'ToastProvider',
      description: 'Context provider for custom toast viewports.',
      props: [],
    },
    { name: 'ToastPortal', description: 'Portals viewport to document body.', props: [] },
    { name: 'ToastViewport', description: 'Fixed bottom-right stack region.', props: [] },
    { name: 'Toast', description: 'Individual toast root container.', props: [] },
    { name: 'ToastContent', description: 'Text column container.', props: [] },
    { name: 'ToastTitle', description: 'Toast title text.', props: [] },
    { name: 'ToastDescription', description: 'Toast body copy.', props: [] },
    { name: 'ToastAction', description: 'Styled action button.', props: [] },
    { name: 'ToastClose', description: 'Dismiss icon button.', props: [] },
  ],
  accessibility: {
    roles: ['region (viewport)', 'status / alert (live announcements)'],
    ariaNotes: ['Supports priority="low" (polite) and priority="high" (assertive) announcements.'],
    keyboard: [
      { key: 'F6 / Tab', behavior: 'Jumps to viewport and navigates actions/close buttons.' },
    ],
    focusAndMotion: [
      'Uses explicit transition-[transform,opacity] honoring prefers-reduced-motion.',
    ],
    narrowScreenNotes: ['Caps width at min(22rem, calc(100% - 2rem)) without using 100vw.'],
  },
};
