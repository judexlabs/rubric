import type { ReactElement } from 'react';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

function SelectBasicDemo(): ReactElement {
  return (
    <Select defaultValue="neutral" items={{ neutral: 'Neutral', paper: 'Paper & Obsidian' }}>
      <SelectTrigger className="w-48" aria-label="Preset">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="neutral">Neutral</SelectItem>
        <SelectItem value="paper">Paper & Obsidian</SelectItem>
      </SelectContent>
    </Select>
  );
}

function SelectGroupedDemo(): ReactElement {
  return (
    <Select defaultValue="pnpm">
      <SelectTrigger size="sm" className="w-40" aria-label="Package manager">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Managers</SelectLabel>
          <SelectItem value="pnpm">pnpm</SelectItem>
          <SelectItem value="npm">npm</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectItem value="bun">bun</SelectItem>
      </SelectContent>
    </Select>
  );
}

export const SELECT_DEMO = {
  primary: SelectBasicDemo,
  examples: [SelectGroupedDemo],
} as const;
