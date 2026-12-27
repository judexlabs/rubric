import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from 'lucide-react';
import type { ReactElement } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

function ToggleGroupSingleDemo(): ReactElement {
  return (
    <ToggleGroup variant="outline" defaultValue={['left']}>
      <ToggleGroupItem value="left" aria-label="Align left">
        <AlignLeftIcon aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="center" aria-label="Align center">
        <AlignCenterIcon aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="right" aria-label="Align right">
        <AlignRightIcon aria-hidden="true" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

function ToggleGroupMultipleDemo(): ReactElement {
  return (
    <ToggleGroup multiple defaultValue={['bold']} size="sm">
      <ToggleGroupItem value="bold" aria-label="Bold">
        <BoldIcon aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic">
        <ItalicIcon aria-hidden="true" />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline">
        <UnderlineIcon aria-hidden="true" />
      </ToggleGroupItem>
    </ToggleGroup>
  );
}

export const TOGGLE_GROUP_DEMO = {
  primary: ToggleGroupSingleDemo,
  examples: [ToggleGroupMultipleDemo],
} as const;
