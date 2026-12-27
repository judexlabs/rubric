import type { CatalogItemMeta } from '../../catalog-types.ts';

export const BANNER_META: CatalogItemMeta = {
  slug: 'banner',
  title: 'Banner',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Dismissible inline status and alert banner with AutoHeight collapse and optional undo strip.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Dismissible Banner with Undo',
      description: 'Closes smoothly via AutoHeight and displays an undo strip to restore content.',
      code: `import { InfoIcon } from 'lucide-react';
import {
  Banner,
  BannerActions,
  BannerContent,
  BannerDescription,
  BannerDismiss,
  BannerIcon,
  BannerTitle,
} from '@/components/ui/banner';
import { Button } from '@/components/ui/button';

export function BannerExample() {
  return (
    <Banner undoLabel="Undo" dismissedLabel="Maintenance notice hidden.">
      <BannerIcon>
        <InfoIcon />
      </BannerIcon>
      <BannerContent>
        <BannerTitle>Scheduled check</BannerTitle>
        <BannerDescription>Registry snapshots rebuild tonight at 02:00 UTC.</BannerDescription>
      </BannerContent>
      <BannerActions>
        <Button type="button" variant="outline" size="xs">
          Details
        </Button>
        <BannerDismiss />
      </BannerActions>
    </Banner>
  );
}`,
    },
    {
      id: 'variants',
      title: 'Semantic Variants',
      description:
        'Status and alert banners mapped to neutral, success, warning, and destructive tokens.',
      code: `import { AlertTriangleIcon, CheckCircle2Icon, XCircleIcon } from 'lucide-react';
import {
  Banner,
  BannerContent,
  BannerDescription,
  BannerIcon,
  BannerTitle,
} from '@/components/ui/banner';

export function BannerVariantsExample() {
  return (
    <div className="flex flex-col border border-border rounded-lg overflow-hidden">
      <Banner variant="success">
        <BannerIcon><CheckCircle2Icon /></BannerIcon>
        <BannerContent>
          <BannerTitle>Published</BannerTitle>
          <BannerDescription>All compiled artifacts match source.</BannerDescription>
        </BannerContent>
      </Banner>
      <Banner variant="warning">
        <BannerIcon><AlertTriangleIcon /></BannerIcon>
        <BannerContent>
          <BannerTitle>Deprecated option</BannerTitle>
          <BannerDescription>Migrate to the semantic density token.</BannerDescription>
        </BannerContent>
      </Banner>
      <Banner variant="destructive" className="border-b-0">
        <BannerIcon><XCircleIcon /></BannerIcon>
        <BannerContent>
          <BannerTitle>Check failed</BannerTitle>
          <BannerDescription>One missing registry dependency was detected.</BannerDescription>
        </BannerContent>
      </Banner>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Banner',
      description: 'Controllable animated banner container with optional undo strip.',
      inherits: "ComponentProps<'div'>",
      props: [
        {
          name: 'variant',
          type: "'default' | 'muted' | 'success' | 'warning' | 'destructive'",
          defaultValue: "'default'",
          description: 'Applies semantic border, tint, icon color, and default ARIA role.',
        },
        {
          name: 'open',
          type: 'boolean',
          description: 'Controlled open visibility state.',
        },
        {
          name: 'defaultOpen',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Initial uncontrolled open state.',
        },
        {
          name: 'onOpenChange',
          type: '(open: boolean) => void',
          description: 'Called whenever the banner is dismissed or restored.',
        },
        {
          name: 'undoLabel',
          type: 'string',
          description: 'Enables the compact undo strip when dismissed.',
        },
        {
          name: 'onUndo',
          type: '() => void',
          description: 'Called when the user restores a dismissed banner via undo.',
        },
        {
          name: 'dismissedLabel',
          type: 'string',
          defaultValue: "'Banner dismissed.'",
          description: 'Status message rendered inside the undo strip.',
        },
      ],
    },
    {
      name: 'BannerIcon',
      description: 'Decorative leading icon wrapper colored by the active variant.',
      props: [],
    },
    {
      name: 'BannerContent',
      description: 'Flexible wrapping container for banner title and description.',
      props: [],
    },
    {
      name: 'BannerTitle',
      description: 'Concise inline headline.',
      props: [],
    },
    {
      name: 'BannerDescription',
      description: 'Secondary explanatory copy.',
      props: [],
    },
    {
      name: 'BannerActions',
      description: 'Right-aligned wrapping action button group.',
      props: [],
    },
    {
      name: 'BannerDismiss',
      description: 'Icon button that dismisses the enclosing banner.',
      inherits: 'ButtonProps',
      props: [
        {
          name: 'aria-label',
          type: 'string',
          defaultValue: "'Dismiss banner'",
          description: 'Accessible label for the dismiss control.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['status', 'alert', 'button'],
    ariaNotes: [
      'Uses role="alert" for warning and destructive variants and role="status" for default, muted, and success.',
      'Undo strip announces dismissal via role="status" and includes labeled Undo and Close controls.',
    ],
    keyboard: [{ key: 'Enter / Space', behavior: 'Activates action, dismiss, or undo buttons.' }],
    focusAndMotion: [
      'Animates height with AutoHeight and opacity with RUBRIC_MOTION.fade / RUBRIC_MOTION.exit.',
    ],
    narrowScreenNotes: [
      'Banner and BannerContent use flex-wrap and min-w-0 so actions wrap cleanly below copy on narrow screens.',
    ],
  },
};
