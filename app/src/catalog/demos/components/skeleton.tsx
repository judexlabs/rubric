import type { ReactElement } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

function SkeletonCardPlaceholderDemo(): ReactElement {
  return (
    <div className="flex w-full max-w-sm items-center gap-3 rounded-lg border border-border bg-card p-4">
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-2/5" />
        <Skeleton className="h-3.5 w-4/5" />
      </div>
    </div>
  );
}

function SkeletonListRowsDemo(): ReactElement {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2.5">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-4 w-12" />
      </div>
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>
  );
}

export const SKELETON_DEMO = {
  primary: SkeletonCardPlaceholderDemo,
  examples: [SkeletonListRowsDemo],
} as const;
