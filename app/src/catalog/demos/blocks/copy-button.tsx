import { useState, type ReactElement } from 'react';
import { CopyButton } from '@/components/rubric/docs/copy-button';

const INSTALL_CMD = 'pnpm dlx shadcn@latest add https://rubric.judexlabs.com/r/copy-button.json';

function CopyButtonInlineCommandDemo(): ReactElement {
  return (
    <div className="flex w-full max-w-lg items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 py-1.5 pr-1.5 pl-3">
      <code className="truncate font-mono text-xs text-foreground">{INSTALL_CMD}</code>
      <CopyButton text={INSTALL_CMD} label="Copy install command" />
    </div>
  );
}

function CopyButtonCustomHandlerDemo(): ReactElement {
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <CopyButton
        text="https://rubric.judexlabs.com/r/docs.json"
        variant="outline"
        size="icon"
        label="Copy registry URL"
        copiedLabel="Registry URL copied"
        writeText={async (value) => {
          setCopiedValue(value);
        }}
      />
      <span className="font-mono text-xs text-muted-foreground">
        {copiedValue === null ? 'Click to test custom async handler' : `Captured: ${copiedValue}`}
      </span>
    </div>
  );
}

export const COPY_BUTTON_DEMO = {
  primary: CopyButtonInlineCommandDemo,
  examples: [CopyButtonCustomHandlerDemo],
} as const;
