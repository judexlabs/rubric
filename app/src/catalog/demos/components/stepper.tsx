import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  Stepper,
  StepperContent,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperList,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from '@/components/ui/stepper';

function StepperDefaultDemo(): ReactElement {
  const [step, setStep] = useState(0);

  return (
    <Stepper value={step} onValueChange={setStep} linear className="w-full max-w-xl">
      <StepperList className="flex-wrap">
        <StepperItem step={0}>
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>Configure</StepperTitle>
          </StepperTrigger>
        </StepperItem>
        <StepperSeparator step={0} />
        <StepperItem step={1}>
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>Verify</StepperTitle>
          </StepperTrigger>
        </StepperItem>
        <StepperSeparator step={1} />
        <StepperItem step={2}>
          <StepperTrigger>
            <StepperIndicator />
            <StepperTitle>Publish</StepperTitle>
          </StepperTrigger>
        </StepperItem>
      </StepperList>
      <div className="rounded-lg border border-border bg-muted/30 p-3">
        <StepperContent step={0}>
          Select registry target and confirm semantic token overrides.
        </StepperContent>
        <StepperContent step={1}>
          Run lint, type check, and compiled registry parity checks.
        </StepperContent>
        <StepperContent step={2}>
          Promote compiled JSON artifacts and refresh static llms.txt output.
        </StepperContent>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={step === 0}
          onClick={() => setStep((prev) => Math.max(0, prev - 1))}
        >
          Back
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={step === 2}
          onClick={() => setStep((prev) => Math.min(2, prev + 1))}
        >
          Continue
        </Button>
      </div>
    </Stepper>
  );
}

function StepperVerticalDemo(): ReactElement {
  const [step, setStep] = useState(1);

  return (
    <Stepper
      value={step}
      onValueChange={setStep}
      orientation="vertical"
      className="w-full max-w-sm"
    >
      <StepperList>
        <StepperItem step={0}>
          <StepperTrigger>
            <StepperIndicator />
            <span>
              <StepperTitle>Install tokens</StepperTitle>
              <StepperDescription>Add @rubric/style variables.</StepperDescription>
            </span>
          </StepperTrigger>
          <StepperSeparator step={0} />
        </StepperItem>
        <StepperItem step={1}>
          <StepperTrigger>
            <StepperIndicator />
            <span>
              <StepperTitle>Mount provider</StepperTitle>
              <StepperDescription>Wrap app root with ThemeProvider.</StepperDescription>
            </span>
          </StepperTrigger>
          <StepperSeparator step={1} />
        </StepperItem>
        <StepperItem step={2}>
          <StepperTrigger>
            <StepperIndicator />
            <span>
              <StepperTitle>Add primitives</StepperTitle>
              <StepperDescription>Install components directly into src.</StepperDescription>
            </span>
          </StepperTrigger>
        </StepperItem>
      </StepperList>
    </Stepper>
  );
}

export const STEPPER_DEMO = {
  primary: StepperDefaultDemo,
  examples: [StepperVerticalDemo],
} as const;
