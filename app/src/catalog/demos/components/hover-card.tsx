import type { ReactElement } from 'react';
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@/components/ui/hover-card';

function HoverCardDemo(): ReactElement {
  return (
    <HoverCard>
      <HoverCardTrigger
        href="#rubric"
        onClick={(e) => e.preventDefault()}
        className="font-medium underline underline-offset-4"
      >
        @rubric
      </HoverCardTrigger>
      <HoverCardContent>
        <p className="font-semibold text-foreground">Rubric UI</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Standalone React 19 primitives built on Base UI and Motion.
        </p>
      </HoverCardContent>
    </HoverCard>
  );
}

function HoverCardTopDemo(): ReactElement {
  return (
    <HoverCard>
      <HoverCardTrigger
        href="#tokens"
        onClick={(e) => e.preventDefault()}
        className="underline underline-offset-4"
      >
        OKLCH tokens
      </HoverCardTrigger>
      <HoverCardContent side="top" align="start">
        <p className="text-xs text-muted-foreground">Perceptually uniform light and dark scales.</p>
      </HoverCardContent>
    </HoverCard>
  );
}

export const HOVER_CARD_DEMO = {
  primary: HoverCardDemo,
  examples: [HoverCardTopDemo],
} as const;
