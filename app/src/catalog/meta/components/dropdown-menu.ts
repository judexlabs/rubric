import type { CatalogItemMeta } from '../../catalog-types.ts';

export const DROPDOWN_MENU_META: CatalogItemMeta = {
  slug: 'dropdown-menu',
  title: 'Dropdown Menu',
  kind: 'component',
  group: 'overlays',
  summary:
    'Motion-bridged dropdown menu built on Base UI Menu with side-aware micro-offset transitions, checkbox and radio items, destructive actions, and shortcut hints.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'actions-menu',
      title: 'Actions & Shortcuts',
      description:
        'Grouped menu items with keyboard shortcut labels, separator, and destructive variant.',
      code: `import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function DropdownMenuActionsExample() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>Actions</DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Component</DropdownMenuLabel>
          <DropdownMenuItem>
            Copy install URL
            <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem>
            Open preview
            <DropdownMenuShortcut>⌘P</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">Remove local override</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}`,
    },
    {
      id: 'checkbox-and-radio',
      title: 'Checkbox & Radio Items',
      description:
        'Stateful toggle and exclusive selection items using right-aligned check indicators.',
      code: `import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export function DropdownMenuSelectionExample() {
  const [showGrid, setShowGrid] = useState(true);
  const [density, setDensity] = useState('comfortable');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>View options</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Canvas</DropdownMenuLabel>
        <DropdownMenuCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
          Show baseline grid
        </DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup value={density} onValueChange={setDensity}>
          <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'DropdownMenu',
      description: 'Root menu controller bridging Base UI open state with Motion AnimatePresence.',
      inherits: 'MenuPrimitive.Root.Props<Payload> (@base-ui/react/menu)',
      props: [
        {
          name: 'open',
          type: 'boolean',
          description: 'Controlled open state of the dropdown menu.',
        },
        {
          name: 'defaultOpen',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Initial open state in uncontrolled mode.',
        },
        {
          name: 'onOpenChange',
          type: '(open: boolean, eventDetails: MenuPrimitive.Root.ChangeEventDetails) => void',
          description: 'Callback fired when the menu opens or closes.',
        },
        {
          name: 'actionsRef',
          type: 'RefObject<MenuPrimitive.Root.Actions | null>',
          description: 'Imperative handle exposing close() and unmount().',
        },
      ],
    },
    {
      name: 'DropdownMenuTrigger',
      description: 'Control that toggles the dropdown menu.',
      inherits: 'MenuPrimitive.Trigger.Props (@base-ui/react/menu)',
      props: [
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description: 'Polymorphic render prop, typically paired with <Button />.',
        },
      ],
    },
    {
      name: 'DropdownMenuContent',
      description:
        'Positioned floating menu surface with collision padding and side-aware spring entrance/exit.',
      inherits: 'MenuPrimitive.Popup.Props (@base-ui/react/menu)',
      props: [
        {
          name: 'align',
          type: "'start' | 'center' | 'end'",
          defaultValue: "'start'",
          description: 'Cross-axis alignment relative to the trigger.',
        },
        {
          name: 'alignOffset',
          type: 'number',
          defaultValue: '0',
          description: 'Pixel offset along the alignment axis.',
        },
        {
          name: 'side',
          type: "'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end'",
          defaultValue: "'bottom'",
          description: 'Preferred side of the trigger to open against.',
        },
        {
          name: 'sideOffset',
          type: 'number',
          defaultValue: '4',
          description: 'Distance in pixels between trigger and menu surface.',
        },
      ],
    },
    {
      name: 'DropdownMenuGroup',
      description: 'Semantic grouping wrapper for related menu items and a group label.',
      inherits: 'MenuPrimitive.Group.Props (@base-ui/react/menu)',
      props: [],
    },
    {
      name: 'DropdownMenuLabel',
      description: 'Non-interactive section heading inside a menu group.',
      inherits: 'MenuPrimitive.GroupLabel.Props (@base-ui/react/menu)',
      props: [
        {
          name: 'inset',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Adds left padding to align with inset menu items.',
        },
      ],
    },
    {
      name: 'DropdownMenuItem',
      description: 'Actionable menu item supporting default and destructive tones.',
      inherits: 'MenuPrimitive.Item.Props (@base-ui/react/menu)',
      props: [
        {
          name: 'variant',
          type: "'default' | 'destructive'",
          defaultValue: "'default'",
          description: 'Applies destructive OKLCH text and hover tint for dangerous actions.',
        },
        {
          name: 'inset',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Indents the item content with pl-8.',
        },
        {
          name: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Disables pointer and keyboard activation.',
        },
      ],
    },
    {
      name: 'DropdownMenuCheckboxItem',
      description: 'Toggleable menu item with a right-aligned check indicator.',
      inherits: 'MenuPrimitive.CheckboxItem.Props (@base-ui/react/menu)',
      props: [
        {
          name: 'checked',
          type: 'boolean',
          description: 'Controlled checked state.',
        },
        {
          name: 'onCheckedChange',
          type: '(checked: boolean, eventDetails: MenuPrimitive.CheckboxItem.ChangeEventDetails) => void',
          description: 'Fired when the checkbox item toggles.',
        },
        {
          name: 'inset',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Indents item text with pl-8.',
        },
      ],
    },
    {
      name: 'DropdownMenuRadioGroup',
      description: 'Manages mutually exclusive DropdownMenuRadioItem selections.',
      inherits: 'MenuPrimitive.RadioGroup.Props<Value> (@base-ui/react/menu)',
      props: [
        {
          name: 'value',
          type: 'Value',
          description: 'Selected radio value.',
        },
        {
          name: 'onValueChange',
          type: '(value: Value, eventDetails: MenuPrimitive.RadioGroup.ChangeEventDetails) => void',
          description: 'Callback fired when a radio item is chosen.',
        },
      ],
    },
    {
      name: 'DropdownMenuRadioItem',
      description: 'Single option within a DropdownMenuRadioGroup.',
      inherits: 'MenuPrimitive.RadioItem.Props (@base-ui/react/menu)',
      props: [
        {
          name: 'value',
          type: 'unknown',
          description: 'Value represented by this radio option.',
        },
        {
          name: 'inset',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Indents item text with pl-8.',
        },
      ],
    },
    {
      name: 'DropdownMenuSeparator',
      description: 'Horizontal hairline divider separating menu sections.',
      inherits: 'MenuPrimitive.Separator.Props (@base-ui/react/menu)',
      props: [],
    },
    {
      name: 'DropdownMenuShortcut',
      description: 'Right-aligned monospace keyboard hint label inside a menu item.',
      inherits: "ComponentProps<'span'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional classes merged onto the shortcut hint.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['menu (DropdownMenuContent)', 'menuitem / menuitemcheckbox / menuitemradio'],
    ariaNotes: [
      'Base UI manages aria-haspopup, aria-expanded, aria-checked, and roving highlight state.',
      'Replaces OS-native <select> for theme switchers and action pickers so keyboard and contrast remain consistent.',
    ],
    keyboard: [
      { key: 'ArrowDown / ArrowUp', behavior: 'Moves highlight through enabled menu items.' },
      { key: 'Enter / Space', behavior: 'Activates the highlighted item.' },
      { key: 'Escape', behavior: 'Closes the menu and returns focus to DropdownMenuTrigger.' },
      {
        key: 'Typeahead characters',
        behavior: 'Jumps highlight to items matching typed characters.',
      },
    ],
    focusAndMotion: [
      'Enters and exits with RUBRIC_MOTION.snappy using a 4px side-aware offset while preserving the last computed positioner coordinates during exit.',
      'Reduced motion disables spring overshoot while maintaining immediate visual feedback.',
    ],
    narrowScreenNotes: [
      'Menu surface clamps to max-w-[var(--available-width)] and max-h-[var(--available-height)] with 8px collision padding so it never clips off-screen.',
    ],
  },
};
