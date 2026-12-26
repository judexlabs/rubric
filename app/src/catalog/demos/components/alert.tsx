import { CheckCircle2Icon, InfoIcon, OctagonAlertIcon, TriangleAlertIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

function AlertDefaultAndStatusDemo(): ReactElement {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Alert>
        <InfoIcon aria-hidden="true" />
        <AlertTitle>Registry manifest synced</AlertTitle>
        <AlertDescription>
          All 20 UI primitives and 4 documentation blocks are up to date.
        </AlertDescription>
      </Alert>
      <Alert variant="success">
        <CheckCircle2Icon aria-hidden="true" />
        <AlertTitle>Build checks passed</AlertTitle>
        <AlertDescription>
          TypeScript 7 type checks, Oxlint rules, and contract tests completed without warnings.
        </AlertDescription>
      </Alert>
    </div>
  );
}

function AlertWarningAndDestructiveDemo(): ReactElement {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Alert variant="warning">
        <TriangleAlertIcon aria-hidden="true" />
        <AlertTitle>Compact density active</AlertTitle>
        <AlertDescription>
          Control heights are scaled down globally while preserving accessible focus rings.
        </AlertDescription>
      </Alert>
      <Alert variant="destructive">
        <OctagonAlertIcon aria-hidden="true" />
        <AlertTitle>Registry publish blocked</AlertTitle>
        <AlertDescription>
          Missing dependency entry in registry.json. Run pnpm registry:check before publishing.
        </AlertDescription>
      </Alert>
    </div>
  );
}

export const ALERT_DEMO = {
  primary: AlertDefaultAndStatusDemo,
  examples: [AlertWarningAndDestructiveDemo],
} as const;
