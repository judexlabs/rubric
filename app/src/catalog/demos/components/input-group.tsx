import { SearchIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group';

function InputGroupSearchDemo(): ReactElement {
  return (
    <InputGroup className="w-full max-w-sm">
      <InputGroupAddon align="inline-start">
        <SearchIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput aria-label="Search components" placeholder="Search components…" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton variant="secondary">Go</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

function InputGroupTextareaDemo(): ReactElement {
  return (
    <InputGroup className="w-full max-w-sm">
      <InputGroupTextarea aria-label="Message" placeholder="Write a message…" rows={3} />
      <InputGroupAddon align="block-end" className="justify-between">
        <InputGroupText className="text-xs">Markdown supported</InputGroupText>
        <InputGroupButton variant="default" size="sm">
          Send
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}

export const INPUT_GROUP_DEMO = {
  primary: InputGroupSearchDemo,
  examples: [InputGroupTextareaDemo],
} as const;
