import type { ReactElement } from 'react';
import { Bubble, BubbleContent, BubbleGroup, BubbleReactions } from '@/components/ui/bubble';

function BubbleDefaultDemo(): ReactElement {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <BubbleGroup side="start">
        <Bubble side="start">
          <BubbleContent variant="muted" side="start">
            Checks passed on all 76 registry items.
          </BubbleContent>
        </Bubble>
      </BubbleGroup>
      <BubbleGroup side="end">
        <Bubble side="end">
          <BubbleContent variant="default" side="end">
            Ship the AI conversation primitives next.
          </BubbleContent>
        </Bubble>
      </BubbleGroup>
    </div>
  );
}

function BubbleReactionsDemo(): ReactElement {
  return (
    <Bubble side="start" className="max-w-md">
      <BubbleContent variant="outline" side="start">
        Drafted seven zero-dependency conversation components using Rubric tokens.
      </BubbleContent>
      <BubbleReactions>
        <button type="button">+1 3</button>
        <button type="button">Ship 2</button>
      </BubbleReactions>
    </Bubble>
  );
}

export const BUBBLE_DEMO = {
  primary: BubbleDefaultDemo,
  examples: [BubbleReactionsDemo],
} as const;
