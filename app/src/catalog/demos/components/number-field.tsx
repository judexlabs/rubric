import { useState, type ReactElement } from 'react';
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldScrubArea,
} from '@/components/ui/number-field';

function NumberFieldDefaultDemo(): ReactElement {
  const [seats, setSeats] = useState<number | null>(4);

  return (
    <div className="flex flex-col gap-2">
      <NumberField value={seats} onValueChange={setSeats} min={0} max={24} className="w-48">
        <NumberFieldScrubArea>
          <span className="text-xs font-medium text-muted-foreground">Seats (drag label)</span>
        </NumberFieldScrubArea>
        <NumberFieldGroup>
          <NumberFieldDecrement />
          <NumberFieldInput aria-label="Seats" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <p className="rubric-numeric text-xs text-muted-foreground">Allocated: {seats ?? 0} seats</p>
    </div>
  );
}

function NumberFieldAffixDemo(): ReactElement {
  return (
    <div className="flex flex-wrap items-end gap-4">
      <NumberField defaultValue={250} min={50} max={1000} step={25} className="w-48">
        <NumberFieldScrubArea direction="vertical">
          <span className="text-xs font-medium text-muted-foreground">Timeout (vertical)</span>
        </NumberFieldScrubArea>
        <NumberFieldGroup size="sm" prefix="~" suffix="ms">
          <NumberFieldDecrement />
          <NumberFieldInput aria-label="Timeout in milliseconds" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
      <NumberField defaultValue={12} min={1} max={100} className="w-44">
        <NumberFieldScrubArea>
          <span className="text-xs font-medium text-muted-foreground">Budget</span>
        </NumberFieldScrubArea>
        <NumberFieldGroup size="lg" prefix="$" suffix="USD">
          <NumberFieldDecrement />
          <NumberFieldInput aria-label="Budget in USD" />
          <NumberFieldIncrement />
        </NumberFieldGroup>
      </NumberField>
    </div>
  );
}

export const NUMBER_FIELD_DEMO = {
  primary: NumberFieldDefaultDemo,
  examples: [NumberFieldAffixDemo],
} as const;
