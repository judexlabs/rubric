import type { ReactElement } from 'react';
import { Kbd } from '@/components/ui/kbd';

function KbdShortcutCombinationsDemo(): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
      <span className="inline-flex items-center gap-1">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
        <span className="ml-1">Search</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <Kbd>⇧</Kbd>
        <Kbd>⌘</Kbd>
        <Kbd>P</Kbd>
        <span className="ml-1">Command palette</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <Kbd>Esc</Kbd>
        <span className="ml-1">Dismiss</span>
      </span>
    </div>
  );
}

function KbdInlineGuidanceDemo(): ReactElement {
  return (
    <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
      Press <Kbd>⌘</Kbd> <Kbd>K</Kbd> anywhere on the site to open the documentation search dialog,
      or press <Kbd>/</Kbd> to jump directly to the filter field.
    </p>
  );
}

export const KBD_DEMO = {
  primary: KbdShortcutCombinationsDemo,
  examples: [KbdInlineGuidanceDemo],
} as const;
