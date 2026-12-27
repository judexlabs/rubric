import type { CatalogItemMeta } from '../../catalog-types.ts';

export const ATTACHMENT_META: CatalogItemMeta = {
  slug: 'attachment',
  title: 'Attachment',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Composable file and media attachment chip supporting icon or image media, upload/error status styling, polymorphic triggers, and action buttons.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Document Attachment',
      description: 'Attachment card with file icon, metadata, and remove action.',
      code: `import { FileTextIcon, XIcon } from 'lucide-react';
import { Attachment, AttachmentAction, AttachmentActions, AttachmentContent, AttachmentDescription, AttachmentMedia, AttachmentTitle } from '@/components/ui/attachment';

export function AttachmentExample() {
  return (
    <Attachment className="max-w-xs">
      <AttachmentMedia>
        <FileTextIcon />
      </AttachmentMedia>
      <AttachmentContent>
        <AttachmentTitle>release-notes.md</AttachmentTitle>
        <AttachmentDescription>24 KB · Markdown</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        <AttachmentAction aria-label="Remove release-notes.md">
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  );
}`,
    },
    {
      id: 'group',
      title: 'Compact Group & Error',
      description: 'Multiple compact attachments including an error state.',
      code: `import { AlertCircleIcon, ImageIcon, PaperclipIcon } from 'lucide-react';
import { Attachment, AttachmentContent, AttachmentDescription, AttachmentGroup, AttachmentMedia, AttachmentTitle, AttachmentTrigger } from '@/components/ui/attachment';

export function AttachmentGroupExample() {
  return (
    <AttachmentGroup>
      <Attachment variant="compact" size="sm">
        <AttachmentTrigger>
          <AttachmentMedia variant="icon" className="size-6">
            <PaperclipIcon className="size-3.5" />
          </AttachmentMedia>
          <AttachmentContent>
            <AttachmentTitle>schema.json</AttachmentTitle>
          </AttachmentContent>
        </AttachmentTrigger>
      </Attachment>
      <Attachment variant="compact" size="sm" status="error">
        <AttachmentMedia variant="icon" className="size-6 text-destructive">
          <AlertCircleIcon className="size-3.5" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>trace.log</AttachmentTitle>
          <AttachmentDescription>Upload failed</AttachmentDescription>
        </AttachmentContent>
      </Attachment>
      <Attachment variant="compact" size="sm">
        <AttachmentMedia variant="icon" className="size-6">
          <ImageIcon className="size-3.5" />
        </AttachmentMedia>
        <AttachmentContent>
          <AttachmentTitle>wireframe.png</AttachmentTitle>
        </AttachmentContent>
      </Attachment>
    </AttachmentGroup>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Attachment',
      description: 'Root flex container representing a single attached file or media item.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'compact'",
          defaultValue: "'default'",
          description: 'Card padding density.',
        },
        {
          name: 'size',
          type: "'default' | 'sm'",
          defaultValue: "'default'",
          description: 'Text size scale.',
        },
        {
          name: 'status',
          type: "'idle' | 'uploading' | 'error'",
          defaultValue: "'idle'",
          description: 'Applies destructive border and tint on error.',
        },
      ],
    },
    { name: 'AttachmentGroup', description: 'Wrapping list container for attachments.', props: [] },
    {
      name: 'AttachmentMedia',
      description: 'Thumbnail or icon preview frame.',
      props: [
        {
          name: 'variant',
          type: "'icon' | 'image'",
          defaultValue: "'icon'",
          description: 'Switches between bordered icon frame and object-cover image slot.',
        },
      ],
    },
    { name: 'AttachmentContent', description: 'Truncating text column.', props: [] },
    { name: 'AttachmentTitle', description: 'Primary attachment filename or label.', props: [] },
    { name: 'AttachmentDescription', description: 'Secondary tabular file metadata.', props: [] },
    { name: 'AttachmentActions', description: 'Trailing action slot.', props: [] },
    {
      name: 'AttachmentAction',
      description: 'Ghost icon button built on Rubric Button.',
      props: [],
    },
    {
      name: 'AttachmentTrigger',
      description: 'Polymorphic clickable wrapper using Base UI useRender.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['list', 'button'],
    ariaNotes: ['Label icon-only AttachmentAction buttons with descriptive aria-label text.'],
    keyboard: [
      {
        key: 'Enter / Space',
        behavior: 'Activates AttachmentTrigger or AttachmentAction buttons.',
      },
    ],
    focusAndMotion: ['Shows focus ring on AttachmentTrigger and action controls.'],
    narrowScreenNotes: [
      'Uses min-w-0 and truncate so long filenames never overflow the container.',
    ],
  },
};
