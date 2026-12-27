import { PaperclipIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Composer,
  ComposerActions,
  ComposerAttachments,
  ComposerFooter,
  ComposerInput,
  ComposerSubmit,
  ComposerTools,
} from '@/components/ui/composer';

function ComposerDefaultDemo(): ReactElement {
  const [busy, setBusy] = useState(false);
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <Composer
        busy={busy}
        onSubmit={(text) => {
          setLastPrompt(text);
          setBusy(true);
        }}
        onStop={() => setBusy(false)}
      >
        <ComposerInput placeholder="Ask Rubric about tokens or motion..." aria-label="Prompt" />
        <ComposerFooter>
          <ComposerTools>
            <Button type="button" variant="ghost" size="icon-xs" aria-label="Attach file">
              <PaperclipIcon className="size-3.5" />
            </Button>
          </ComposerTools>
          <ComposerActions>
            <ComposerSubmit />
          </ComposerActions>
        </ComposerFooter>
      </Composer>
      {lastPrompt !== null ? (
        <p className="text-xs text-muted-foreground">
          {busy ? 'Generating response for: ' : 'Last sent: '}
          <span className="text-foreground">{lastPrompt}</span>
        </p>
      ) : null}
    </div>
  );
}

function ComposerAttachmentsDemo(): ReactElement {
  const [files, setFiles] = useState<readonly string[]>(['registry.json']);

  return (
    <Composer onSubmit={() => {}} className="w-full max-w-lg">
      <ComposerAttachments>
        {files.map((file) => (
          <Badge key={file} variant="secondary">
            {file}
          </Badge>
        ))}
      </ComposerAttachments>
      <ComposerInput placeholder="Summarize attached files..." aria-label="Prompt" />
      <ComposerFooter>
        <ComposerTools>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setFiles((prev) => [...prev, `item-${String(prev.length + 1)}.tsx`])}
          >
            Add file
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            disabled={files.length === 0}
            onClick={() => setFiles((prev) => prev.slice(0, -1))}
          >
            Remove last
          </Button>
        </ComposerTools>
        <ComposerActions>
          <ComposerSubmit />
        </ComposerActions>
      </ComposerFooter>
    </Composer>
  );
}

export const COMPOSER_DEMO = {
  primary: ComposerDefaultDemo,
  examples: [ComposerAttachmentsDemo],
} as const;
