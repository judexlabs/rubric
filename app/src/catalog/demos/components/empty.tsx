import { FolderOpenIcon, SearchXIcon } from 'lucide-react';
import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';

function EmptyDefaultDemo(): ReactElement {
  return (
    <Empty className="w-full max-w-md">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <FolderOpenIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>Create your first project to begin indexing.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button">New project</Button>
      </EmptyContent>
    </Empty>
  );
}

function EmptySearchDemo(): ReactElement {
  return (
    <Empty className="w-full max-w-md py-6">
      <EmptyHeader>
        <EmptyMedia>
          <SearchXIcon className="size-6" aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>No matches found</EmptyTitle>
        <EmptyDescription>Try clearing filters or searching a different keyword.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button type="button" variant="outline" size="sm">
          Clear filters
        </Button>
      </EmptyContent>
    </Empty>
  );
}

export const EMPTY_DEMO = {
  primary: EmptyDefaultDemo,
  examples: [EmptySearchDemo],
} as const;
