import type { CatalogItemMeta } from '../../catalog-types.ts';

export const SHEET_META: CatalogItemMeta = {
  slug: 'sheet',
  title: 'Sheet',
  kind: 'component',
  group: 'overlays',
  summary:
    'Four-side spring slide panel built on Base UI Dialog with edge-anchored layout and swipe-to-dismiss pointer drag physics.',
  previewMode: 'iframe',
  examples: [
    {
      id: 'right-drawer',
      title: 'Right Side Sheet',
      description:
        'Default right-anchored drawer with header, body content, footer actions, and swipe-to-dismiss enabled.',
      code: `import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export function SheetRightExample() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Open inspector</SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Token inspector</SheetTitle>
          <SheetDescription>
            Review active surface contrast and density height variables.
          </SheetDescription>
        </SheetHeader>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>Density: comfortable (--control-h-md: 32px)</p>
          <p>Palette: neutral OKLCH</p>
        </div>
        <SheetFooter>
          <SheetClose render={<Button variant="outline" />}>Done</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}`,
    },
    {
      id: 'all-sides',
      title: 'Side Variants',
      description:
        'Sheets anchor cleanly to left, right, top, or bottom edges with matching slide and swipe directions.',
      code: `import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

export function SheetBottomExample() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="secondary" />}>Open bottom sheet</SheetTrigger>
      <SheetContent side="bottom">
        <SheetHeader>
          <SheetTitle>Quick actions</SheetTitle>
          <SheetDescription>Drag down on the header or press Escape to dismiss.</SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Sheet',
      description:
        'Root slide-panel controller wrapping Base UI Dialog with Motion exit lifecycle bridging.',
      inherits: 'DialogPrimitive.Root.Props<Payload> (@base-ui/react/dialog)',
      props: [
        {
          name: 'open',
          type: 'boolean',
          description: 'Controlled open state of the sheet.',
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
            'Called whenever the sheet opens or closes, including after swipe dismissal.',
        },
        {
          name: 'actionsRef',
          type: 'RefObject<DialogPrimitive.Root.Actions | null>',
          description: 'Imperative handle exposing close() and unmount().',
        },
      ],
    },
    {
      name: 'SheetTrigger',
      description: 'Element that opens the sheet when activated.',
      inherits: 'DialogPrimitive.Trigger.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description: 'Polymorphic render prop for pairing with Button.',
        },
      ],
    },
    {
      name: 'SheetClose',
      description: 'Control that closes the sheet.',
      inherits: 'DialogPrimitive.Close.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description: 'Polymorphic render prop for rendering a custom close control.',
        },
      ],
    },
    {
      name: 'SheetPortal',
      description: 'Portal wrapper handling AnimatePresence exit completion and keepMounted mode.',
      inherits: 'DialogPrimitive.Portal.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'keepMounted',
          type: 'boolean',
          defaultValue: 'false',
          description: 'Keeps the sheet DOM mounted while closed.',
        },
      ],
    },
    {
      name: 'SheetOverlay',
      description: 'Translucent backdrop scrim with fade motion.',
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
      name: 'SheetContent',
      description:
        'Edge-anchored panel with spring slide animation, optional close button, and swipe-to-dismiss drag controls.',
      inherits: 'DialogPrimitive.Popup.Props (@base-ui/react/dialog)',
      props: [
        {
          name: 'side',
          type: "'left' | 'right' | 'top' | 'bottom'",
          defaultValue: "'right'",
          description: 'Viewport edge where the sheet attaches and slides from.',
        },
        {
          name: 'showCloseButton',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Renders the top-right close icon button.',
        },
        {
          name: 'swipeToDismiss',
          type: 'boolean',
          defaultValue: 'true',
          description:
            'Enables pointer drag dismissal (> 80px offset or > 400px/s velocity) from the sheet frame or header while ignoring interactive inputs and scrollable areas.',
        },
        {
          name: 'className',
          type: 'string | ((state: DialogPrimitive.Popup.State) => string | undefined)',
          description: 'Additional classes or state-driven className callback.',
        },
      ],
    },
    {
      name: 'SheetHeader',
      description:
        'Header region acting as a swipe handle and container for title and description.',
      inherits: "ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional classes merged onto the header.',
        },
      ],
    },
    {
      name: 'SheetFooter',
      description: 'Bottom-pinned action container using mt-auto.',
      inherits: "ComponentProps<'div'>",
      props: [
        {
          name: 'className',
          type: 'string',
          description: 'Additional classes merged onto the footer.',
        },
      ],
    },
    {
      name: 'SheetTitle',
      description: 'Accessible heading linked via aria-labelledby.',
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
      name: 'SheetDescription',
      description: 'Accessible description linked via aria-describedby.',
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
    roles: ['dialog (SheetContent)', 'aria-modal="true" managed by Base UI Dialog'],
    ariaNotes: [
      'Always provide SheetTitle so screen readers announce the drawer title when opened.',
      'Swipe-to-dismiss explicitly ignores inputs, buttons, links, scroll areas, and [data-no-sheet-drag] targets so scrolling and controls remain reliable.',
    ],
    keyboard: [
      { key: 'Escape', behavior: 'Closes the sheet and restores focus to SheetTrigger.' },
      { key: 'Tab / Shift+Tab', behavior: 'Cycles focus within the open sheet.' },
    ],
    focusAndMotion: [
      'Slides using RUBRIC_MOTION.sheet spring physics and fades the scrim with RUBRIC_MOTION.fade.',
      'Under prefers-reduced-motion, spring transitions collapse to instant.',
    ],
    narrowScreenNotes: [
      'Left and right sheets clamp width to w-[min(86%,24rem)] while top and bottom sheets clamp height to max-h-[85dvh] with internal overflow-y-auto.',
    ],
  },
};
