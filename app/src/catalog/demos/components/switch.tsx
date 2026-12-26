import { useId, useState, type ReactElement } from 'react';
import { Switch } from '@/components/ui/switch';

function SwitchLabeledDemo(): ReactElement {
  const id = useId();
  const [compact, setCompact] = useState(false);

  return (
    <div className="flex items-center gap-3">
      <Switch id={id} checked={compact} onCheckedChange={setCompact} />
      <label htmlFor={id} className="cursor-pointer text-sm font-medium text-foreground">
        Compact control density ({compact ? 'On' : 'Off'})
      </label>
    </div>
  );
}

function SwitchDisabledStatesDemo(): ReactElement {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Switch disabled aria-label="Disabled unchecked switch" />
        <span>Disabled unchecked</span>
      </div>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Switch disabled defaultChecked aria-label="Disabled checked switch" />
        <span>Disabled checked</span>
      </div>
    </div>
  );
}

export const SWITCH_DEMO = {
  primary: SwitchLabeledDemo,
  examples: [SwitchDisabledStatesDemo],
} as const;
