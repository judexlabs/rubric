import type { CatalogItemMeta } from '../../catalog-types.ts';

export const COMPOSER_META: CatalogItemMeta = {
  slug: 'composer',
  title: 'Composer',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Auto-growing conversational prompt composer with attachment slot, keyboard submission, and idle/busy SwapIcon action.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Prompt Composer with Busy Toggle',
      description:
        'Auto-sizes as text wraps and swaps the send arrow for a stop square while busy.',
      code: `import { PaperclipIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Composer,
  ComposerActions,
  ComposerFooter,
  ComposerInput,
  ComposerSubmit,
  ComposerTools,
} from '@/components/ui/composer';

export function ComposerExample() {
  const [busy, setBusy] = useState(false);

  return (
    <Composer
      busy={busy}
      onSubmit={() => setBusy(true)}
      onStop={() => setBusy(false)}
      className="max-w-lg"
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
  );
}`,
    },
    {
      id: 'attachments',
      title: 'Attachment Tray',
      description:
        'Smoothly expands the attachment slot via AutoHeight as context chips are added.',
      code: `import { useState } from 'react';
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

export function ComposerAttachmentsExample() {
  const [files, setFiles] = useState<string[]>(['registry.json']);

  return (
    <Composer onSubmit={() => {}} className="max-w-lg">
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
            onClick={() => setFiles((prev) => [...prev, \`item-\${prev.length + 1}.tsx\`])}
          >
            Add file
          </Button>
        </ComposerTools>
        <ComposerActions>
          <ComposerSubmit />
        </ComposerActions>
      </ComposerFooter>
    </Composer>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Composer',
      description:
        'Form root managing prompt value, submission guard, busy state, and stop callback.',
      inherits: "Omit<ComponentProps<'form'>, 'onSubmit'>",
      props: [
        { name: 'value', type: 'string', description: 'Controlled input value.' },
        {
          name: 'defaultValue',
          type: 'string',
          defaultValue: "''",
          description: 'Initial uncontrolled value.',
        },
        {
          name: 'onValueChange',
          type: '(value: string) => void',
          description: 'Called on input edits.',
        },
        {
          name: 'onSubmit',
          type: '(value: string) => void',
          description: 'Called with the untrimmed prompt text when trimmed content is non-empty.',
        },
        {
          name: 'busy',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Switches submit action to stop mode.',
        },
        {
          name: 'onStop',
          type: '() => void',
          description: 'Called when clicking stop while busy.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Disables editing and submission.',
        },
      ],
    },
    {
      name: 'ComposerAttachments',
      description: 'AutoHeight tray that animates open as attachment items appear.',
      props: [],
    },
    {
      name: 'ComposerInput',
      description: 'Auto-growing textarea submitting on Enter (respecting IME composition).',
      inherits: "ComponentProps<'textarea'>",
      props: [],
    },
    {
      name: 'ComposerFooter',
      description: 'Wrapping row aligning tools and submit actions.',
      props: [],
    },
    {
      name: 'ComposerTools',
      description: 'Leading slot for attachment, voice, or picker controls.',
      props: [],
    },
    {
      name: 'ComposerActions',
      description: 'Trailing slot for character counters or submit button.',
      props: [],
    },
    {
      name: 'ComposerSubmit',
      description: 'Icon button swapping between send arrow and stop square.',
      inherits: 'ButtonProps',
      props: [
        { name: 'busy', type: 'boolean', description: 'Optional local busy override.' },
        {
          name: 'onStop',
          type: '() => void',
          description: 'Optional local stop handler override.',
        },
        {
          name: 'sendLabel',
          type: 'string',
          defaultValue: "'Send message'",
          description: 'Accessible label when idle.',
        },
        {
          name: 'stopLabel',
          type: 'string',
          defaultValue: "'Stop generating'",
          description: 'Accessible label when busy.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['form', 'textbox', 'button'],
    ariaNotes: [
      'Supply aria-label or an associated label for ComposerInput.',
      'ComposerSubmit switches aria-label between sendLabel and stopLabel based on busy state.',
    ],
    keyboard: [
      { key: 'Enter', behavior: 'Submits when non-empty and not composing via IME.' },
      { key: 'Shift + Enter', behavior: 'Inserts a newline without submitting.' },
    ],
    focusAndMotion: [
      'Displays a focus-within ring on the outer form card and swaps icons cleanly via SwapIcon.',
    ],
    narrowScreenNotes: [
      'ComposerFooter wraps tool buttons cleanly and ComposerInput scrolls vertically past max-h-48.',
    ],
  },
};
