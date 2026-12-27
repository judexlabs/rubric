import { AlertCircleIcon, FileTextIcon, ImageIcon, PaperclipIcon, XIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
  AttachmentTrigger,
} from '@/components/ui/attachment';

function AttachmentDefaultDemo(): ReactElement {
  return (
    <Attachment className="w-full max-w-xs">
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
}

function AttachmentGroupDemo(): ReactElement {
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
}

export const ATTACHMENT_DEMO = {
  primary: AttachmentDefaultDemo,
  examples: [AttachmentGroupDemo],
} as const;
