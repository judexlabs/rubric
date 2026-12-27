import type { ReactElement } from 'react';
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from '@/components/ui/combobox';

const FRAMEWORKS = ['React', 'Tailwind CSS', 'Base UI', 'Motion'] as const;
const TAGS = ['UI', 'A11y', 'Motion', 'OKLCH'] as const;

function ComboboxSingleDemo(): ReactElement {
  return (
    <Combobox items={FRAMEWORKS}>
      <ComboboxInput
        className="w-full max-w-xs"
        aria-label="Framework"
        placeholder="Select framework…"
        showClear
      />
      <ComboboxContent>
        <ComboboxEmpty>No matches found.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

function ComboboxChipsDemo(): ReactElement {
  const anchor = useComboboxAnchor();
  return (
    <Combobox multiple items={TAGS} defaultValue={['UI']}>
      <ComboboxChips ref={anchor} className="w-full max-w-sm">
        <ComboboxValue>
          {(values: string[]) => values.map((val) => <ComboboxChip key={val}>{val}</ComboboxChip>)}
        </ComboboxValue>
        <ComboboxChipsInput aria-label="Tags" placeholder="Add tag…" />
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxList>
          {(tag: string) => (
            <ComboboxItem key={tag} value={tag}>
              {tag}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export const COMBOBOX_DEMO = {
  primary: ComboboxSingleDemo,
  examples: [ComboboxChipsDemo],
} as const;
