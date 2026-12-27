import type { CatalogItemMeta } from '../../catalog-types.ts';

export const INPUT_GROUP_META: CatalogItemMeta = {
  slug: 'input-group',
  title: 'Input Group',
  kind: 'component',
  group: 'form-controls',
  summary:
    'Unified input wrapper supporting inline and block addons, embedded action buttons, and shared focus rings.',
  previewMode: 'container',
  examples: [
    {
      id: 'search',
      title: 'Inline Search Addons',
      description: 'Pairs a leading icon addon and trailing button inside one shared border.',
      code: `import { SearchIcon } from 'lucide-react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';

export function InputGroupSearchExample() {
  return (
    <InputGroup className="w-full max-w-sm">
      <InputGroupAddon align="inline-start">
        <SearchIcon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput placeholder="Search components…" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton variant="secondary">Go</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}`,
    },
    {
      id: 'textarea-toolbar',
      title: 'Textarea with Footer Addon',
      description: 'Combine InputGroupTextarea with a block-end action bar.',
      code: `import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupTextarea,
} from '@/components/ui/input-group';

export function InputGroupTextareaExample() {
  return (
    <InputGroup className="w-full max-w-sm">
      <InputGroupTextarea placeholder="Write a message…" rows={3} />
      <InputGroupAddon align="block-end" className="justify-between">
        <InputGroupText className="text-xs">Markdown supported</InputGroupText>
        <InputGroupButton variant="default" size="sm">Send</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'InputGroup',
      description: 'Shared border and focus-ring container.',
      props: [{ name: 'className', type: 'string', description: 'Additional wrapper classes.' }],
    },
    {
      name: 'InputGroupAddon',
      description: 'Inline or block slot that forwards clicks to the input.',
      props: [
        {
          name: 'align',
          type: "'inline-start' | 'inline-end' | 'block-start' | 'block-end'",
          defaultValue: "'inline-start'",
          description: 'Addon placement relative to control.',
        },
      ],
    },
    {
      name: 'InputGroupButton',
      description: 'Compact button nested inside an addon.',
      props: [
        {
          name: 'size',
          type: "'xs' | 'sm' | 'icon-xs' | 'icon-sm'",
          defaultValue: "'xs'",
          description: 'Addon button sizing.',
        },
      ],
    },
    {
      name: 'InputGroupText',
      description: 'Static text or icon prefix/suffix.',
      props: [{ name: 'className', type: 'string', description: 'Additional classes.' }],
    },
    {
      name: 'InputGroupInput',
      description: 'Borderless Input wired to container focus rings.',
      props: [
        { name: 'className', type: 'string | function', description: 'Additional input classes.' },
      ],
    },
    {
      name: 'InputGroupTextarea',
      description: 'Borderless Textarea wired to container focus rings.',
      props: [{ name: 'className', type: 'string', description: 'Additional textarea classes.' }],
    },
  ],
  accessibility: {
    roles: ['group containing textbox and optional buttons'],
    ariaNotes: [
      'Provide an explicit aria-label or external Label linked to InputGroupInput / InputGroupTextarea.',
    ],
    keyboard: [{ key: 'Tab', behavior: 'Moves focus between the inner input and addon buttons.' }],
    focusAndMotion: [
      'Uses CSS :has(:focus-visible) and explicit border/ring transitions without transition-all.',
    ],
    narrowScreenNotes: [
      'Uses min-w-0 and flex-1 so the input shrinks gracefully inside narrow rows.',
    ],
  },
};
