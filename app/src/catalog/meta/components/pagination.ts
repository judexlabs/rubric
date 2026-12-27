import type { CatalogItemMeta } from '../../catalog-types.ts';

export const PAGINATION_META: CatalogItemMeta = {
  slug: 'pagination',
  title: 'Pagination',
  kind: 'component',
  group: 'navigation-disclosure',
  summary:
    'Accessible page navigation bar with tabular numerals, active page highlight, and polymorphic link support.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Page Controls',
      description: 'Previous/Next buttons, numbered pages, and overflow ellipsis.',
      code: `import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

export function PaginationDefaultExample() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem><PaginationPrevious href="#p1" /></PaginationItem>
        <PaginationItem><PaginationLink href="#p1">1</PaginationLink></PaginationItem>
        <PaginationItem><PaginationLink href="#p2" isActive>2</PaginationLink></PaginationItem>
        <PaginationItem><PaginationLink href="#p3">3</PaginationLink></PaginationItem>
        <PaginationItem><PaginationEllipsis /></PaginationItem>
        <PaginationItem><PaginationNext href="#p3" /></PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}`,
    },
    {
      id: 'compact',
      title: 'Previous & Next Only',
      description: 'Minimal two-control pager for compact footers.',
      code: `import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';

export function PaginationCompactExample() {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem><PaginationPrevious href="#prev" text="Prev" /></PaginationItem>
        <PaginationItem><PaginationNext href="#next" text="Next" /></PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Pagination',
      description: 'Nav landmark with aria-label="Pagination".',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'PaginationContent',
      description: 'Flex list holding page controls.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'PaginationItem',
      description: 'Single pagination list item.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'PaginationLink',
      description: 'Polymorphic page button/link styled with buttonVariants.',
      props: [
        {
          name: 'isActive',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Marks current page with outline variant and aria-current="page".',
        },
        {
          name: 'size',
          type: "ButtonProps['size']",
          defaultValue: "'icon-sm'",
          description: 'Control height size preset.',
        },
      ],
    },
    {
      name: 'PaginationPrevious',
      description: 'Previous page control with chevron icon.',
      props: [
        {
          name: 'text',
          type: 'string',
          defaultValue: "'Previous'",
          description: 'Visible text on sm+ viewports.',
        },
      ],
    },
    {
      name: 'PaginationNext',
      description: 'Next page control with chevron icon.',
      props: [
        {
          name: 'text',
          type: 'string',
          defaultValue: "'Next'",
          description: 'Visible text on sm+ viewports.',
        },
      ],
    },
    {
      name: 'PaginationEllipsis',
      description: 'Visual indicator for omitted page numbers.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
  ],
  accessibility: {
    roles: ['navigation (aria-label="Pagination")', 'link'],
    ariaNotes: [
      'Active page sets aria-current="page"; Previous/Next provide explicit aria-label strings.',
    ],
    keyboard: [{ key: 'Tab / Enter', behavior: 'Focuses and activates page links.' }],
    focusAndMotion: ['Inherits Rubric buttonVariants focus ring and explicit transitions.'],
    narrowScreenNotes: [
      'Hides Previous/Next text labels below sm breakpoint while preserving icons and wraps via flex-wrap.',
    ],
  },
};
