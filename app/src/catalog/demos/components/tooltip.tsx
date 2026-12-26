import { CopyIcon, InfoIcon, SlidersHorizontalIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

function TooltipIconActionDemo(): ReactElement {
  return (
    <div className="flex items-center gap-2">
      <Tooltip>
        <TooltipTrigger
          render={<Button type="button" variant="outline" size="icon-sm" aria-label="Copy token" />}
        >
          <CopyIcon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Copy CSS variable</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button type="button" variant="outline" size="icon-sm" aria-label="Token guidance" />
          }
        >
          <InfoIcon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Inspect contrast ratio</TooltipContent>
      </Tooltip>
      <Tooltip>
        <TooltipTrigger
          render={
            <Button type="button" variant="outline" size="icon-sm" aria-label="Density controls" />
          }
        >
          <SlidersHorizontalIcon aria-hidden="true" />
        </TooltipTrigger>
        <TooltipContent>Toggle compact density</TooltipContent>
      </Tooltip>
    </div>
  );
}

function TooltipPlacementSidesDemo(): ReactElement {
  const sides = ['top', 'right', 'bottom', 'left'] as const;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {sides.map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger render={<Button type="button" variant="outline" size="sm" />}>
            {side}
          </TooltipTrigger>
          <TooltipContent side={side}>Tooltip placed on {side}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}

export const TOOLTIP_DEMO = {
  primary: TooltipIconActionDemo,
  examples: [TooltipPlacementSidesDemo],
} as const;
