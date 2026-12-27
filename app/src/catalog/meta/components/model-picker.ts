import type { CatalogItemMeta } from '../../catalog-types.ts';

export const MODEL_PICKER_META: CatalogItemMeta = {
  slug: 'model-picker',
  title: 'Model Picker',
  kind: 'component',
  group: 'ai-conversation',
  summary:
    'Model selector popover with HoverGlide listbox navigation, discrete capability meters, status indicators, and effort switcher.',
  previewMode: 'container',
  examples: [
    {
      id: 'default',
      title: 'Model & Reasoning Effort Picker',
      description:
        'Combines capability meters, availability states, and a segmented effort control.',
      code: `import { useState } from 'react';
import {
  ModelPicker,
  ModelPickerContent,
  ModelPickerEffort,
  ModelPickerItem,
  ModelPickerList,
  ModelPickerMetric,
  ModelPickerNote,
  ModelPickerTrigger,
} from '@/components/ui/model-picker';

export function ModelPickerExample() {
  const [model, setModel] = useState('balanced');
  const [effort, setEffort] = useState('medium');

  return (
    <ModelPicker value={model} onValueChange={setModel} effort={effort} onEffortChange={setEffort}>
      <ModelPickerTrigger>{model} · {effort}</ModelPickerTrigger>
      <ModelPickerContent>
        <ModelPickerList>
          <ModelPickerItem value="fast">
            <span className="font-medium">Fast</span>
            <ModelPickerMetric label="Speed" value={5} />
          </ModelPickerItem>
          <ModelPickerItem value="balanced">
            <span className="font-medium">Balanced</span>
            <ModelPickerMetric label="Depth" value={4} />
          </ModelPickerItem>
          <ModelPickerItem value="reasoning" status="busy" statusText="High load">
            <span className="font-medium">Reasoning</span>
            <ModelPickerMetric label="Depth" value={5} />
          </ModelPickerItem>
        </ModelPickerList>
        <ModelPickerEffort />
        <ModelPickerNote>Effort controls thinking budget per turn.</ModelPickerNote>
      </ModelPickerContent>
    </ModelPicker>
  );
}`,
    },
    {
      id: 'checking-status',
      title: 'Custom Effort Options & Checking State',
      description:
        'Keep the popover open on select and display checking spinners for unavailable models.',
      code: `import { useState } from 'react';
import {
  ModelPicker,
  ModelPickerContent,
  ModelPickerEffort,
  ModelPickerItem,
  ModelPickerList,
  ModelPickerTrigger,
} from '@/components/ui/model-picker';

export function ModelPickerCheckingExample() {
  const [model, setModel] = useState('standard');

  return (
    <ModelPicker value={model} onValueChange={setModel} closeOnSelect={false}>
      <ModelPickerTrigger>Model: {model}</ModelPickerTrigger>
      <ModelPickerContent>
        <ModelPickerList>
          <ModelPickerItem value="standard">
            <span className="font-medium">Standard</span>
          </ModelPickerItem>
          <ModelPickerItem value="preview" status="checking" statusText="Checking" disabled>
            <span className="font-medium">Preview</span>
          </ModelPickerItem>
        </ModelPickerList>
        <ModelPickerEffort
          label="Latency mode"
          options={[
            { value: 'auto', label: 'Auto' },
            { value: 'low', label: 'Fast' },
            { value: 'max', label: 'Max' },
          ]}
        />
      </ModelPickerContent>
    </ModelPicker>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'ModelPicker',
      description:
        'Root state provider managing selected model, effort level, and popover open state.',
      props: [
        { name: 'value', type: 'string', description: 'Controlled selected model identifier.' },
        {
          name: 'defaultValue',
          type: 'string',
          defaultValue: "''",
          description: 'Initial uncontrolled model identifier.',
        },
        {
          name: 'onValueChange',
          type: '(value: string) => void',
          description: 'Called when a model option is chosen.',
        },
        { name: 'effort', type: 'string', description: 'Controlled reasoning effort value.' },
        {
          name: 'defaultEffort',
          type: 'string',
          defaultValue: "'medium'",
          description: 'Initial effort selection.',
        },
        {
          name: 'onEffortChange',
          type: '(effort: string) => void',
          description: 'Called when effort changes.',
        },
        { name: 'open', type: 'boolean', description: 'Controlled popover open state.' },
        {
          name: 'defaultOpen',
          type: 'boolean',
          description: 'Initial uncontrolled popover open state.',
        },
        {
          name: 'onOpenChange',
          type: '(open: boolean) => void',
          description: 'Called when the popover opens or closes.',
        },
        {
          name: 'closeOnSelect',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Closes popover automatically after picking a model.',
        },
      ],
    },
    {
      name: 'ModelPickerTrigger',
      description: 'Popover trigger button appending a chevron icon.',
      inherits: 'ButtonProps',
      props: [],
    },
    {
      name: 'ModelPickerContent',
      description: 'Width-clamped popover panel housing model list, effort control, and notes.',
      inherits: 'PopoverContentProps',
      props: [],
    },
    {
      name: 'ModelPickerList',
      description: 'Keyboard-navigable listbox enhanced with HoverGlideSurface.',
      inherits: "ComponentProps<'div'>",
      props: [],
    },
    {
      name: 'ModelPickerItem',
      description: 'Option row displaying selection checkmark and ready/checking/busy status.',
      inherits: "Omit<ComponentProps<'button'>, 'value' | 'onSelect'>",
      props: [
        { name: 'value', type: 'string', description: 'Unique model option identifier.' },
        {
          name: 'status',
          type: "'ready' | 'checking' | 'busy'",
          defaultValue: "'ready'",
          description: 'Displays spinner or warning glyph alongside option.',
        },
        { name: 'statusText', type: 'string', description: 'Optional short status message.' },
        {
          name: 'disabled',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Disables option selection and removes it from arrow navigation.',
        },
        {
          name: 'onSelect',
          type: '(value: string) => void',
          description: 'Optional callback fired alongside context selection.',
        },
      ],
    },
    {
      name: 'ModelPickerMetric',
      description: 'Discrete bar meter exposing an accessible ratio image label.',
      inherits: "Omit<ComponentProps<'div'>, 'children'>",
      props: [
        { name: 'label', type: 'string', description: 'Metric name (e.g. Speed or Depth).' },
        {
          name: 'value',
          type: 'number',
          description: 'Filled bar count clamped between 0 and max.',
        },
        { name: 'max', type: 'number', defaultValue: '5', description: 'Total bar segments.' },
      ],
    },
    {
      name: 'ModelPickerEffort',
      description: 'Full-width SegmentedControl embedded at the bottom of the popover.',
      props: [
        {
          name: 'options',
          type: 'readonly ModelPickerEffortOption[]',
          description: 'Effort segments (defaults to Off / Low / Medium / High).',
        },
        {
          name: 'label',
          type: 'string',
          defaultValue: "'Reasoning effort'",
          description: 'Visible heading and aria-label.',
        },
      ],
    },
    {
      name: 'ModelPickerNote',
      description: 'Subtle footer note separated by a top hairline border.',
      props: [],
    },
  ],
  accessibility: {
    roles: ['listbox', 'option', 'radiogroup', 'img', 'dialog'],
    ariaNotes: [
      'ModelPickerList exposes role="listbox" with aria-selected on each ModelPickerItem option.',
      'ModelPickerMetric renders its bar graphic with role="img" and aria-label="Label: N of M".',
    ],
    keyboard: [
      { key: 'ArrowDown / ArrowUp', behavior: 'Cycles focus through enabled model options.' },
      { key: 'Home / End', behavior: 'Jumps focus to the first or last enabled model option.' },
      { key: 'Enter / Space', behavior: 'Selects the focused model option.' },
      { key: 'Escape', behavior: 'Closes the model picker popover.' },
    ],
    focusAndMotion: [
      'Uses zero-bounce HoverGlide for list rows and tactile SegmentedControl spring for effort selection.',
    ],
    narrowScreenNotes: [
      'Popover clamps width with max-w-[min(20rem,var(--available-width))] and wraps item metadata gracefully.',
    ],
  },
};
