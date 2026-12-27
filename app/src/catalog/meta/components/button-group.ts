import type { CatalogItemMeta } from '../../catalog-types.ts';

export const BUTTON_GROUP_META: CatalogItemMeta = {
  slug: 'button-group',
  title: 'Button Group',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Horizontal or vertical group joining related buttons, text labels, and hairline separators seamlessly.',
  previewMode: 'container',
  examples: [
    {
      id: 'horizontal',
      title: 'Horizontal Group',
      description: 'Joins adjacent outline buttons into a single segmented bar.',
      code: `import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonGroupSeparator } from '@/components/ui/button-group';

export function ButtonGroupHorizontalExample() {
  return (
    <ButtonGroup>
      <Button variant="outline">Back</Button>
      <ButtonGroupSeparator />
      <Button variant="outline">Duplicate</Button>
      <ButtonGroupSeparator />
      <Button variant="outline">Archive</Button>
    </ButtonGroup>
  );
}`,
    },
    {
      id: 'vertical-and-addon',
      title: 'Text Addon & Vertical Stack',
      description: 'Combine ButtonGroupText prefixes or stack controls vertically.',
      code: `import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonGroupText } from '@/components/ui/button-group';

export function ButtonGroupAddonExample() {
  return (
    <ButtonGroup>
      <ButtonGroupText>Zoom</ButtonGroupText>
      <Button variant="outline" size="sm">100%</Button>
      <Button variant="outline" size="sm">Fit</Button>
    </ButtonGroup>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'ButtonGroup',
      description: 'Group container merging inner radii and borders.',
      props: [
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description: 'Layout axis for grouped buttons.',
        },
      ],
    },
    {
      name: 'ButtonGroupText',
      description: 'Non-interactive muted prefix or suffix label.',
      props: [{ name: 'className', type: 'string', description: 'Additional addon classes.' }],
    },
    {
      name: 'ButtonGroupSeparator',
      description: 'Hairline divider built on Rubric Separator.',
      props: [
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'vertical'",
          description: 'Divider axis matching parent group.',
        },
      ],
    },
    {
      name: 'buttonGroupVariants',
      description: 'CVA variant helper for button group layout.',
      props: [
        {
          name: 'orientation',
          type: "'horizontal' | 'vertical'",
          defaultValue: "'horizontal'",
          description: 'Selects horizontal or vertical seam rules.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['group'],
    ariaNotes: [
      'Add aria-label to ButtonGroup so assistive tech announces the relationship between actions.',
    ],
    keyboard: [
      { key: 'Tab', behavior: 'Moves focus sequentially across buttons inside the group.' },
    ],
    focusAndMotion: [
      'Focused children lift via z-10 so focus rings never clip behind sibling buttons.',
    ],
    narrowScreenNotes: ['Keep labels brief or switch to orientation="vertical" on compact widths.'],
  },
};
