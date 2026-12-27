import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '@/components/ui/button-group';

function ButtonGroupHorizontalDemo(): ReactElement {
  return (
    <ButtonGroup aria-label="Document actions">
      <Button type="button" variant="outline">
        Back
      </Button>
      <ButtonGroupSeparator />
      <Button type="button" variant="outline">
        Duplicate
      </Button>
      <ButtonGroupSeparator />
      <Button type="button" variant="outline">
        Archive
      </Button>
    </ButtonGroup>
  );
}

function ButtonGroupAddonDemo(): ReactElement {
  return (
    <ButtonGroup aria-label="Zoom presets">
      <ButtonGroupText>Zoom</ButtonGroupText>
      <Button type="button" variant="outline" size="sm">
        100%
      </Button>
      <Button type="button" variant="outline" size="sm">
        Fit
      </Button>
    </ButtonGroup>
  );
}

export const BUTTON_GROUP_DEMO = {
  primary: ButtonGroupHorizontalDemo,
  examples: [ButtonGroupAddonDemo],
} as const;
