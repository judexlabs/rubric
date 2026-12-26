import { ChevronDownIcon, CopyIcon, FileCode2Icon, Trash2Icon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

function DropdownMenuActionsDemo(): ReactElement {
  const [lastAction, setLastAction] = useState('None');

  return (
    <div className="flex flex-wrap items-center gap-3">
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button type="button" variant="outline" />}>
          Registry Actions
          <ChevronDownIcon className="size-3.5" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Item Actions</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => {
                setLastAction('Copy install URL');
              }}
            >
              <CopyIcon aria-hidden="true" />
              Copy install URL
              <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setLastAction('View JSON manifest');
              }}
            >
              <FileCode2Icon aria-hidden="true" />
              View JSON manifest
              <DropdownMenuShortcut>⌘J</DropdownMenuShortcut>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => {
              setLastAction('Clear local cache');
            }}
          >
            <Trash2Icon aria-hidden="true" />
            Clear local cache
            <DropdownMenuShortcut>⌫</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <span className="font-mono text-xs text-muted-foreground">Last: {lastAction}</span>
    </div>
  );
}

function DropdownMenuCheckboxAndRadioDemo(): ReactElement {
  const [showTokens, setShowTokens] = useState(true);
  const [preset, setPreset] = useState('neutral');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button type="button" variant="outline" />}>
        Display Options
        <ChevronDownIcon className="size-3.5" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Preferences</DropdownMenuLabel>
          <DropdownMenuCheckboxItem checked={showTokens} onCheckedChange={setShowTokens}>
            Show OKLCH values
          </DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Surface Preset</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={preset}
            onValueChange={(value) => {
              if (typeof value === 'string') {
                setPreset(value);
              }
            }}
          >
            <DropdownMenuRadioItem value="neutral">Neutral</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="paper">Paper</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const DROPDOWN_MENU_DEMO = {
  primary: DropdownMenuActionsDemo,
  examples: [DropdownMenuCheckboxAndRadioDemo],
} as const;
