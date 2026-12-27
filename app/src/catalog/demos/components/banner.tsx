import { AlertTriangleIcon, CheckCircle2Icon, InfoIcon, XCircleIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import {
  Banner,
  BannerActions,
  BannerContent,
  BannerDescription,
  BannerDismiss,
  BannerIcon,
  BannerTitle,
} from '@/components/ui/banner';

function BannerDefaultDemo(): ReactElement {
  return (
    <div className="w-full max-w-xl overflow-hidden rounded-lg border border-border">
      <Banner undoLabel="Undo" dismissedLabel="Maintenance notice hidden." className="border-b-0">
        <BannerIcon>
          <InfoIcon />
        </BannerIcon>
        <BannerContent>
          <BannerTitle>Scheduled check</BannerTitle>
          <BannerDescription>Registry snapshots rebuild tonight at 02:00 UTC.</BannerDescription>
        </BannerContent>
        <BannerActions>
          <BannerDismiss variant="outline" size="xs" aria-label="Acknowledge notice">
            Acknowledge
          </BannerDismiss>
          <BannerDismiss />
        </BannerActions>
      </Banner>
    </div>
  );
}

function BannerVariantsDemo(): ReactElement {
  return (
    <div className="flex w-full max-w-xl flex-col overflow-hidden rounded-lg border border-border">
      <Banner variant="success">
        <BannerIcon>
          <CheckCircle2Icon />
        </BannerIcon>
        <BannerContent>
          <BannerTitle>Published</BannerTitle>
          <BannerDescription>All compiled artifacts match source.</BannerDescription>
        </BannerContent>
      </Banner>
      <Banner variant="warning">
        <BannerIcon>
          <AlertTriangleIcon />
        </BannerIcon>
        <BannerContent>
          <BannerTitle>Deprecated option</BannerTitle>
          <BannerDescription>Migrate to the semantic density token.</BannerDescription>
        </BannerContent>
      </Banner>
      <Banner variant="destructive" className="border-b-0">
        <BannerIcon>
          <XCircleIcon />
        </BannerIcon>
        <BannerContent>
          <BannerTitle>Check failed</BannerTitle>
          <BannerDescription>One missing registry dependency was detected.</BannerDescription>
        </BannerContent>
      </Banner>
    </div>
  );
}

export const BANNER_DEMO = {
  primary: BannerDefaultDemo,
  examples: [BannerVariantsDemo],
} as const;
