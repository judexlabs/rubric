import { AlertTriangleIcon, CheckIcon, SparklesIcon, XCircleIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';

function BadgeSemanticVariantsDemo(): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="default">Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="destructive">Destructive</Badge>
    </div>
  );
}

function BadgeLeadingIconsDemo(): ReactElement {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="secondary">
        <SparklesIcon aria-hidden="true" />
        OKLCH tokens
      </Badge>
      <Badge variant="success">
        <CheckIcon aria-hidden="true" />
        Verified
      </Badge>
      <Badge variant="warning">
        <AlertTriangleIcon aria-hidden="true" />
        Preview
      </Badge>
      <Badge variant="destructive">
        <XCircleIcon aria-hidden="true" />
        Deprecated
      </Badge>
    </div>
  );
}

export const BADGE_DEMO = {
  primary: BadgeSemanticVariantsDemo,
  examples: [BadgeLeadingIconsDemo],
} as const;
