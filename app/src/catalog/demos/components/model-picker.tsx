import { useState, type ReactElement } from 'react';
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

function ModelPickerDefaultDemo(): ReactElement {
  const [model, setModel] = useState('balanced');
  const [effort, setEffort] = useState('medium');

  return (
    <ModelPicker value={model} onValueChange={setModel} effort={effort} onEffortChange={setEffort}>
      <ModelPickerTrigger>
        <span className="capitalize">{model}</span>
        <span className="text-muted-foreground">· {effort}</span>
      </ModelPickerTrigger>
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
}

function ModelPickerCheckingDemo(): ReactElement {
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
}

export const MODEL_PICKER_DEMO = {
  primary: ModelPickerDefaultDemo,
  examples: [ModelPickerCheckingDemo],
} as const;
