import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

function DialogModalDemo(): ReactElement {
  return (
    <Dialog>
      <DialogTrigger render={<Button type="button" variant="outline" />}>Open Dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish Registry Snapshot</DialogTitle>
          <DialogDescription>
            Confirm that all static JSON manifests have passed AST and contract verification.
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Publishing updates the files served from <code>/r/*.json</code> without altering existing
          consumer overrides.
        </p>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="ghost" />}>Cancel</DialogClose>
          <DialogClose render={<Button type="button" />}>Confirm</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DialogControlledFormDemo(): ReactElement {
  const [open, setOpen] = useState(false);
  const [projectName, setProjectName] = useState('rubric-docs');
  const [savedName, setSavedName] = useState('rubric-docs');

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger render={<Button type="button" variant="secondary" />}>
          Edit Workspace Name
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rename Workspace</DialogTitle>
            <DialogDescription>
              Update the identifier used in generated CLI snippets.
            </DialogDescription>
          </DialogHeader>
          <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
            Workspace slug
            <Input
              value={projectName}
              onChange={(event) => {
                setProjectName(event.target.value);
              }}
            />
          </label>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setOpen(false);
              }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => {
                setSavedName(projectName.trim() || savedName);
                setOpen(false);
              }}
            >
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <span className="font-mono text-xs text-muted-foreground">Current: {savedName}</span>
    </div>
  );
}

export const DIALOG_DEMO = {
  primary: DialogModalDemo,
  examples: [DialogControlledFormDemo],
} as const;
