import type { CatalogItemMeta } from '../../catalog-types.ts';

export const BADGE_META: CatalogItemMeta = {
  slug: 'badge',
  title: 'Badge',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Compact pill label for status, version tags, and metadata across six pure OKLCH semantic variants.',
  previewMode: 'container',
  examples: [
    {
      id: 'variants',
      title: 'Semantic Variants',
      description:
        'Six neutral and status-tinted badge variants with accessible foreground contrast.',
      code: `import { Badge } from '@/components/ui/badge';

export function BadgeVariantsExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="success">Verified</Badge>
      <Badge variant="warning">Beta</Badge>
      <Badge variant="destructive">Deprecated</Badge>
    </div>
  );
}`,
    },
    {
      id: 'with-icons',
      title: 'With Leading Icons',
      description:
        'Direct SVG children automatically scale to 12px (size-3) with consistent gap spacing.',
      code: `import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function BadgeIconsExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success">
        <CheckCircle2 />
        Passing
      </Badge>
      <Badge variant="warning">
        <AlertTriangle />
        Needs review
      </Badge>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Badge',
      description: 'Inline pill indicator rendered as a <span> with data-slot="badge".',
      inherits: "React.ComponentProps<'span'>",
      props: [
        {
          name: 'variant',
          type: "'default' | 'secondary' | 'outline' | 'destructive' | 'success' | 'warning'",
          defaultValue: "'default'",
          description: 'Semantic surface, border, and text token combination.',
        },
        {
          name: 'className',
          type: 'string',
          description: 'Additional utility classes merged via cn().',
        },
      ],
    },
    {
      name: 'badgeVariants',
      description: 'CVA helper for reusing badge styling on anchor or custom inline elements.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'secondary' | 'outline' | 'destructive' | 'success' | 'warning'",
          defaultValue: "'default'",
          description: 'Selects the semantic variant class set.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['Inline text container (<span>); non-interactive status or metadata label.'],
    ariaNotes: [
      'Avoid relying on color alone to convey status; include concise text alongside success, warning, or destructive variants.',
      'Mark decorative icons inside badges with aria-hidden="true" when text already conveys the meaning.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior: 'Non-focusable by default; skipped in keyboard tab order.',
      },
    ],
    focusAndMotion: [
      'Uses explicit transition-[color,background-color,border-color] without layout animations.',
      'Respects global prefers-reduced-motion: reduce defaults.',
    ],
    narrowScreenNotes: [
      'Uses w-fit, shrink-0, and whitespace-nowrap; place badge clusters inside flex-wrap containers on narrow screens.',
    ],
  },
};
