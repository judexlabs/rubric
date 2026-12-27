import { FileTextIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import {
  Citation,
  CitationContent,
  CitationFooter,
  CitationHeader,
  CitationQuote,
  CitationTitle,
  CitationTrigger,
  SourceStack,
  SourceStackContent,
  SourceStackItem,
  SourceStackTrigger,
} from '@/components/ui/citation';

function CitationDefaultDemo(): ReactElement {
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
      and isolate token overrides cleanly{' '}
      <Citation>
        <CitationTrigger aria-label="Citation 2">2</CitationTrigger>
        <CitationContent>
          <CitationHeader>Theme Layer</CitationHeader>
          <CitationTitle>Neutral OKLCH Tokens</CitationTitle>
          <CitationQuote>
            Surfaces bind to semantic variables with <mark>zero hardcoded palette</mark> classes.
          </CitationQuote>
          <CitationFooter>
            <span>style.json</span>
            <span>:root</span>
          </CitationFooter>
        </CitationContent>
      </Citation>
      .
    </p>
  );
}

function SourceStackDemo(): ReactElement {
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-2">
      <SourceStack>
        <SourceStackTrigger>3 sources</SourceStackTrigger>
        <SourceStackContent>
          {['Color & Surface Tokens', 'Density & Radii', 'Motion System'].map((title) => (
            <SourceStackItem key={title} onClick={() => setSelected(title)}>
              <FileTextIcon className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{title}</span>
            </SourceStackItem>
          ))}
        </SourceStackContent>
      </SourceStack>
      {selected !== null ? (
        <p className="text-xs text-muted-foreground">Opened source: {selected}</p>
      ) : null}
    </div>
  );
}

export const CITATION_DEMO = {
  primary: CitationDefaultDemo,
  examples: [SourceStackDemo],
} as const;
