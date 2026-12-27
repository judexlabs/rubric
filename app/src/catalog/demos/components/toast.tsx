import { useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import { Toaster, createToastManager } from '@/components/ui/toast';

function ToastTonesDemo(): ReactElement {
  const [manager] = useState(() => createToastManager());
  return (
    <div className="flex flex-wrap gap-2">
      <Toaster toastManager={manager} />
      <Button
        type="button"
        onClick={() => manager.add({ title: 'Registry synced', type: 'success' })}
      >
        Success
      </Button>
      <Button
        type="button"
        variant="outline"
        onClick={() => manager.add({ title: 'Rate limit near', type: 'warning' })}
      >
        Warning
      </Button>
      <Button
        type="button"
        variant="destructive"
        onClick={() => manager.add({ title: 'Deploy failed', type: 'destructive' })}
      >
        Error
      </Button>
    </div>
  );
}

function ToastActionDemo(): ReactElement {
  const [manager] = useState(() => createToastManager());
  return (
    <div>
      <Toaster toastManager={manager} />
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          manager.add({
            title: 'Archived item',
            description: 'Moved to trash.',
            actionProps: { children: 'Undo', onClick: () => {} },
          })
        }
      >
        Archive with undo
      </Button>
    </div>
  );
}

export const TOAST_DEMO = {
  primary: ToastTonesDemo,
  examples: [ToastActionDemo],
} as const;
