import type { CatalogItemMeta } from '../../catalog-types.ts';

export const TABLE_META: CatalogItemMeta = {
  slug: 'table',
  title: 'Table',
  kind: 'component',
  group: 'layout-data',
  summary:
    'Responsive tabular data primitives with tabular numerals, subtle row hover states, and built-in horizontal overflow containment.',
  previewMode: 'container',
  examples: [
    {
      id: 'basic',
      title: 'Token Summary Table',
      description: 'Table automatically wraps the <table> element in an overflow-x-auto container.',
      code: `import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function TableBasicExample() {
  return (
    <Table>
      <TableCaption>Control heights across default and compact density modes.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Token</TableHead>
          <TableHead>Default</TableHead>
          <TableHead className="text-right">Compact</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-mono text-xs">--control-h-sm</TableCell>
          <TableCell>28px</TableCell>
          <TableCell className="text-right">24px</TableCell>
        </TableRow>
        <TableRow>
          <TableCell className="font-mono text-xs">--control-h-md</TableCell>
          <TableCell>32px</TableCell>
          <TableCell className="text-right">28px</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
}`,
    },
    {
      id: 'with-footer',
      title: 'Table with Summary Footer',
      description: 'Use TableFooter for totals and data-state="selected" on highlighted rows.',
      code: `import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function TableFooterExample() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Layer</TableHead>
          <TableHead className="text-right">Items</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow data-state="selected">
          <TableCell>UI Primitives</TableCell>
          <TableCell className="text-right">60</TableCell>
        </TableRow>
        <TableRow>
          <TableCell>Composable Blocks</TableCell>
          <TableCell className="text-right">7</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell className="text-right">67</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Table',
      description: 'Scroll-wrapped native <table> with tabular-nums formatting.',
      inherits: "React.ComponentProps<'table'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional classes applied to the inner <table> element.',
        },
      ],
    },
    {
      name: 'TableHeader',
      description: 'Semantic <thead> section with bottom row border rules.',
      inherits: "React.ComponentProps<'thead'>",
      props: [
        { name: 'className', type: 'string', description: 'Additional classes merged via cn().' },
      ],
    },
    {
      name: 'TableBody',
      description: 'Semantic <tbody> section removing the trailing border on the final row.',
      inherits: "React.ComponentProps<'tbody'>",
      props: [
        { name: 'className', type: 'string', description: 'Additional classes merged via cn().' },
      ],
    },
    {
      name: 'TableFooter',
      description: 'Muted <tfoot> summary band with top border.',
      inherits: "React.ComponentProps<'tfoot'>",
      props: [
        { name: 'className', type: 'string', description: 'Additional classes merged via cn().' },
      ],
    },
    {
      name: 'TableRow',
      description: 'Table row with subtle hover tint and data-[state=selected] highlight.',
      inherits: "React.ComponentProps<'tr'>",
      props: [
        { name: 'className', type: 'string', description: 'Additional classes merged via cn().' },
      ],
    },
    {
      name: 'TableHead',
      description: 'Column header cell (<th>) with muted label styling.',
      inherits: "React.ComponentProps<'th'>",
      props: [
        { name: 'className', type: 'string', description: 'Additional classes merged via cn().' },
      ],
    },
    {
      name: 'TableCell',
      description: 'Standard data cell (<td>) with middle alignment and nowrap default.',
      inherits: "React.ComponentProps<'td'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional classes; add whitespace-normal when wrapping long copy.',
        },
      ],
    },
    {
      name: 'TableCaption',
      description: 'Accessible bottom table caption (<caption>).',
      inherits: "React.ComponentProps<'caption'>",
      props: [
        { name: 'className', type: 'string', description: 'Additional classes merged via cn().' },
      ],
    },
  ],
  accessibility: {
    roles: [
      'Native HTML table semantics (<table>, <thead>, <tbody>, <tfoot>, <tr>, <th>, <td>, <caption>)',
    ],
    ariaNotes: [
      'Use TableCaption or aria-label on Table to give screen readers a concise summary of the dataset.',
      'Use scope="col" or scope="row" on TableHead cells when tables have complex multi-axis headers.',
    ],
    keyboard: [
      {
        key: 'Tab',
        behavior:
          'Moves focus across interactive controls inside cells; scrollable wrapper supports arrow scrolling when focused.',
      },
    ],
    focusAndMotion: [
      'TableRow uses explicit transition-colors for hover highlights and respects prefers-reduced-motion: reduce.',
    ],
    narrowScreenNotes: [
      'Table wraps <table> in a .rubric-scroll overflow-x-auto container so wide columns scroll locally without breaking page width.',
    ],
  },
};
