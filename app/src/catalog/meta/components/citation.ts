import type { CatalogItemMeta } from '../../catalog-types.ts';

export const CITATION_META: CatalogItemMeta = {
  slug: 'citation',
  title: 'Citation',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Inline citation markers and grouped source stacks with hover/tap popovers and HoverGlide item selection.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Inline Citation Markers',
      description:
        'Hover or click numbered markers to preview the referenced title, quote, and source.',
      code: `import {
  Citation,
  CitationContent,
  CitationFooter,
  CitationHeader,
  CitationQuote,
  CitationTitle,
  CitationTrigger,
} from '@/components/ui/citation';

export function CitationExample() {
  return (
    <p className="max-w-lg text-sm leading-relaxed text-foreground">
      All interactive primitives honor reduced motion defaults{' '}
      <Citation>
        <CitationTrigger aria-label="Citation 1">1</CitationTrigger>
        <CitationContent>
          <CitationHeader>Design System Specification</CitationHeader>
          <CitationTitle>Motion &amp; Accessibility</CitationTitle>
          <CitationQuote>
            Users preferring reduced motion receive <mark>10ms fallback</mark> transitions.
          </CitationQuote>
          <CitationFooter>
            <span>design-system.md</span>
            <span>Section 4</span>
          </CitationFooter>
        </CitationContent>
      </Citation>{' '}
      across overlays, tabs, and ambient indicators.
    </p>
  );
}`,
    },
    {
      id: 'source-stack',
      title: 'Grouped Source Stack',
      description: 'Collect multiple references into a compact pill with HoverGlide list items.',
      code: `import { FileTextIcon } from 'lucide-react';
import {
  SourceStack,
  SourceStackContent,
  SourceStackItem,
  SourceStackTrigger,
} from '@/components/ui/citation';

export function SourceStackExample() {
  return (
    <SourceStack>
      <SourceStackTrigger>3 sources</SourceStackTrigger>
      <SourceStackContent>
        <SourceStackItem onClick={() => {}}>
          <FileTextIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">Color &amp; Surface Tokens</span>
        </SourceStackItem>
        <SourceStackItem onClick={() => {}}>
          <FileTextIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">Density &amp; Radii</span>
        </SourceStackItem>
        <SourceStackItem onClick={() => {}}>
          <FileTextIcon className="size-3.5 shrink-0 text-muted-foreground" />
          <span className="truncate">Motion System</span>
        </SourceStackItem>
      </SourceStackContent>
    </SourceStack>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Citation',
      description: 'Root popover wrapper for an inline citation marker.',
      inherits: 'ComponentProps<typeof Popover>',
      props: [],
    },
    {
      name: 'CitationTrigger',
      description: 'Compact numbered trigger opening on hover or press.',
      inherits: 'ComponentProps<typeof PopoverTrigger>',
      props: [
        {
          name: 'openOnHover',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Enables hover preview delay alongside click/tap.',
        },
        {
          name: 'delay',
          type: 'number',
          defaultValue: '180',
          description: 'Open delay in milliseconds on hover.',
        },
        {
          name: 'closeDelay',
          type: 'number',
          defaultValue: '120',
          description: 'Close delay in milliseconds on leave.',
        },
      ],
    },
    {
      name: 'CitationContent',
      description: 'Width-clamped popover surface holding source excerpt.',
      inherits: 'PopoverContentProps',
      props: [],
    },
    {
      name: 'CitationHeader',
      description: 'Top metadata row for source category or domain.',
      props: [],
    },
    { name: 'CitationTitle', description: 'Cited document or section title.', props: [] },
    {
      name: 'CitationQuote',
      description: 'Left-bordered excerpt supporting semantic <mark> highlights.',
      props: [],
    },
    {
      name: 'CitationFooter',
      description: 'Footer metadata row for page, section, or link.',
      props: [],
    },
    {
      name: 'SourceStack',
      description: 'Root popover wrapper for a grouped source list.',
      inherits: 'ComponentProps<typeof Popover>',
      props: [],
    },
    {
      name: 'SourceStackTrigger',
      description: 'Pill button opening the grouped source stack.',
      inherits: 'ComponentProps<typeof PopoverTrigger>',
      props: [],
    },
    {
      name: 'SourceStackContent',
      description: 'Popover list surface enhanced with HoverGlideSurface.',
      inherits: 'PopoverContentProps',
      props: [],
    },
    {
      name: 'SourceStackItem',
      description:
        'Interactive anchor (when href is provided) or button row inside SourceStackContent.',
      props: [
        {
          name: 'href',
          type: 'string | undefined',
          description: 'Renders an anchor element when provided, otherwise a button.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['button', 'dialog', 'link'],
    ariaNotes: [
      'Provide descriptive aria-label text on numeric CitationTrigger markers (e.g., "Citation 1").',
      'Popover opens on both hover and click/tap so touch and keyboard users have equal access.',
    ],
    keyboard: [
      { key: 'Enter / Space', behavior: 'Opens citation preview or activates source stack item.' },
      { key: 'Escape', behavior: 'Closes the active citation or source stack popover.' },
    ],
    focusAndMotion: [
      'Uses Rubric Popover transitions and zero-bounce HoverGlide inside SourceStackContent.',
    ],
    narrowScreenNotes: [
      'Popover width clamps via max-w-[min(20rem,var(--available-width))] to stay inside mobile viewports.',
    ],
  },
};
