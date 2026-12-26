import type { CatalogItemMeta } from '../../catalog-types.ts';

export const DIALOG_META: CatalogItemMeta = {
  slug: 'dialog',
  title: 'Dialog',
  kind: 'component',
  group: 'overlays',
  summary:
    'Motion-bridged modal dialog built on Base UI Dialog with CSS grid centering, backdrop fade, snappy scale entrance, and transparent controlled/uncontrolled exit animations.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'modal-confirmation',
      title: 'Modal Dialog',
      description:
        'Uncontrolled modal dialog with header, body content, and footer actions including optional close button.',
      code: `import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

export function DialogModalExample() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish registry update</DialogTitle>
          <DialogDescription>
            This builds all 24 items and writes static JSON files to app/public/r/.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton>
          <Button>Confirm publish</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    },
    {
      id: 'controlled-form-dialog',
      title: 'Controlled Form Dialog',
      description: 'Controlled dialog state paired with Input fields and explicit close handling.',
      code: `import { useState } from 'react';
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

export function DialogFormExample() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>Rename preset</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Rename theme preset</DialogTitle>
          <DialogDescription>Choose a concise identifier for your project.</DialogDescription>
        </DialogHeader>
        <Input defaultValue="paper-obsidian" aria-label="Preset name" />
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
          <Button onClick={() => setOpen(false)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Dialog',
      description:
        'Root modal controller bridging Base UI open state and actionsRef unmount lifecycle with Motion AnimatePresence.',
      inherits: 'DialogPrimitive.Root.Props<Payload> (@base-ui/react/dialog)',
      props: [
        {
          name: 'open',
          type: 'boolean',
          description: 'Controlled open state of the dialog.',
        },
        {
          name: 'defaultOpen',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Initial open state in uncontrolled mode.',
        },
        {
          name: 'onOpenChange',
          type: '(open: boolean, eventDetails: DialogPrimitive.Root.ChangeEventDetails) => void',
          description:
            'Fired when the dialog opens or closes; closing defers unmount until Motion exit completes.',
        },
        {
          name: 'actionsRef',
          type: 'RefObject<DialogPrimitive.Root.Actions | null>',
          description: 'Imperative handle exposing close() and unmount() actions.',
        },
      ],
    },
    {
      name: 'DialogTrigger',
      description: 'Element that opens the dialog when activated.',
      inherits: 'DialogPrimitive.Trigger.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description: 'Polymorphic render prop, typically paired with <Button />.',
        },
      ],
    },
    {
      name: 'DialogClose',
      description: 'Control inside the dialog that closes it when activated.',
      inherits: 'DialogPrimitive.Close.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description: 'Polymorphic render prop for rendering a Rubric Button as the close action.',
        },
      ],
    },
    {
      name: 'DialogPortal',
      description:
        'Portal wrapper managing AnimatePresence exit completion and optional keepMounted mode.',
      inherits: 'DialogPrimitive.Portal.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'keepMounted',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Keeps the portal mounted while closed and toggles inert/hidden after exit.',
        },
        {
          name: 'container',
          type: 'HTMLElement | ShadowRoot | RefObject<HTMLElement | ShadowRoot | null> | null',
          description: 'Optional custom mount target for the portal.',
        },
      ],
    },
    {
      name: 'DialogOverlay',
      description: 'Backdrop scrim with subtle blur and fade transition.',
      inherits: 'DialogPrimitive.Backdrop.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'className',
          type: 'string | ((state: DialogPrimitive.Backdrop.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'DialogContent',
      description:
        'Centered modal surface combining DialogOverlay, scrollable viewport grid, popup motion, and optional top-right close button.',
      inherits: 'DialogPrimitive.Popup.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'showCloseButton',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Renders an accessible top-right X icon close button when true.',
        },
        {
          name: 'className',
          type: 'string | ((state: DialogPrimitive.Popup.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'DialogHeader',
      description: 'Vertical stack container for DialogTitle and DialogDescription.',
      inherits: "ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional Tailwind classes merged onto the header wrapper.',
        },
      ],
    },
    {
      name: 'DialogFooter',
      description: 'Responsive action row that stacks on mobile and right-aligns on desktop.',
      inherits: "ComponentProps<'div'>",
      props: [
        {
          name: 'showCloseButton',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Appends an outline Close button wired to DialogClose.',
        },
        {
          name: 'className',
          type: 'string',
          description: 'Additional Tailwind classes merged onto the footer wrapper.',
        },
      ],
    },
    {
      name: 'DialogTitle',
      description: 'Accessible heading linked via aria-labelledby to the dialog popup.',
      inherits: 'DialogPrimitive.Title.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'className',
          type: 'string | ((state: DialogPrimitive.Title.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'DialogDescription',
      description: 'Supporting description linked via aria-describedby to the dialog popup.',
      inherits: 'DialogPrimitive.Description.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'className',
          type: 'string | ((state: DialogPrimitive.Description.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['dialog (DialogContent)', 'aria-modal="true" managed by Base UI Dialog'],
    ariaNotes: [
      'Always include DialogTitle (visually or with sr-only) so assistive technology announces the modal purpose.',
      'Closing applies pointer-events-none and inert immediately so background content cannot be double-triggered during exit.',
    ],
    keyboard: [
      { key: 'Escape', behavior: 'Closes the active dialog and returns focus to DialogTrigger.' },
      { key: 'Tab / Shift+Tab', behavior: 'Cycles focus within the modal focus trap.' },
    ],
    focusAndMotion: [
      'Popup enters with RUBRIC_MOTION.snappy (scale 0.96 -> 1, y 6 -> 0) and backdrop fades with RUBRIC_MOTION.fade.',
      'Base UI manages focus trapping and focus restoration on close; exit unmounts only after AnimatePresence completes.',
    ],
    narrowScreenNotes: [
      'Viewport uses grid place-items-center with overflow-y-auto and max-h-[calc(100dvh-2rem)] max-w-[calc(100%-2rem)] so tall dialogs scroll cleanly on mobile.',
    ],
  },
};
