import { ArrowUpRightIcon, PlusIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

function ButtonVariantsDemo(): ReactElement {
  const [clicks, setClicks] = useState(0);

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          onClick={() => {
            setClicks((count) => count + 1);
          }}
        >
          Primary{clicks > 0 ? ` (${clicks})` : ''}
        </Button>
        <Button type="button" variant="secondary">
          Secondary
        </Button>
        <Button type="button" variant="outline">
          Outline
        </Button>
        <Button type="button" variant="ghost">
          Ghost
        </Button>
        <Button type="button" variant="destructive">
          Destructive
        </Button>
        <Button type="button" variant="link">
          Link
        </Button>
      </div>
    </div>
  );
}

function ButtonSizesAndPolymorphicDemo(): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" variant="outline" size="xs">
        Extra small
      </Button>
      <Button type="button" variant="outline" size="sm">
        Small
      </Button>
      <Button type="button" variant="outline" size="default">
        Default
      </Button>
      <Button type="button" variant="outline" size="lg">
        Large
      </Button>
      <Button type="button" variant="outline" size="icon" aria-label="Add item">
        <PlusIcon aria-hidden="true" />
      </Button>
      <a
        href="#button-link-preview"
        onClick={(event) => {
          event.preventDefault();
        }}
        className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }))}
      >
        Anchor button
        <ArrowUpRightIcon aria-hidden="true" />
      </a>
    </div>
  );
}

export const BUTTON_DEMO = {
  primary: ButtonVariantsDemo,
  examples: [ButtonSizesAndPolymorphicDemo],
} as const;
