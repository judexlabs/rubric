import type { CatalogItemMeta } from '../../catalog-types.ts';

export const BREADCRUMB_META: CatalogItemMeta = {
  slug: 'breadcrumb',
  title: 'Breadcrumb',
  kind: 'component',
  group: 'navigation-disclosure',
  summary:
    'Semantic breadcrumb navigation trail with polymorphic links, chevron separators, and overflow ellipsis.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Basic Trail',
      description: 'Displays current location hierarchy with aria-current="page".',
      code: `import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export function BreadcrumbDefaultExample() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#home">Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbLink href="#components">Components</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Breadcrumb</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    },
    {
      id: 'ellipsis',
      title: 'Collapsed Trail',
      description: 'Use BreadcrumbEllipsis to indicate truncated intermediate segments.',
      code: `import {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';

export function BreadcrumbEllipsisExample() {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#home">Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>Settings</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Breadcrumb',
      description: 'Nav landmark with aria-label="Breadcrumb".',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'BreadcrumbList',
      description: 'Ordered list wrapping trail items.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'BreadcrumbItem',
      description: 'List item wrapper.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'BreadcrumbLink',
      description: 'Polymorphic anchor via Base UI useRender.',
      props: [
        {
          name: 'render',
          type: 'ReactElement | function',
          description: 'Custom router link element.',
        },
      ],
    },
    {
      name: 'BreadcrumbPage',
      description: 'Current page leaf with aria-current="page".',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'BreadcrumbSeparator',
      description: 'Decorative separator defaulting to ChevronRightIcon.',
      props: [
        { name: 'children', type: 'ReactNode', description: 'Optional custom separator glyph.' },
      ],
    },
    {
      name: 'BreadcrumbEllipsis',
      description: 'Decorative ellipsis indicator for collapsed levels.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
  ],
  accessibility: {
    roles: ['navigation (aria-label="Breadcrumb")', 'list', 'link'],
    ariaNotes: [
      'Separators and ellipsis carry aria-hidden="true"; BreadcrumbPage uses aria-disabled="true" and aria-current="page".',
    ],
    keyboard: [{ key: 'Tab', behavior: 'Moves focus through ancestor links.' }],
    focusAndMotion: ['Explicit color transition with focus-visible ring.'],
    narrowScreenNotes: ['Wraps long paths across lines cleanly via flex-wrap and break-words.'],
  },
};
