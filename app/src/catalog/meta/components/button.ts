import type { CatalogItemMeta } from '../../catalog-types.ts';

export const BUTTON_META: CatalogItemMeta = {
  slug: 'button',
  title: 'Button',
  kind: 'component',
  group: 'actions-feedback',
  summary:
    'Density-bound action button built on Base UI Button with six semantic variants, eight control-height sizes, and polymorphic render support.',
  previewMode: 'container',
  examples: [
    {
      id: 'variants',
      title: 'Variants',
      description: 'Six semantic button styles using pure OKLCH surface and border tokens.',
      code: `import { Button } from '@/components/ui/button';

export function ButtonVariantsExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="destructive">Destructive</Button>
      <Button variant="link">Link</Button>
    </div>
  );
}`,
    },
    {
      id: 'sizes-and-render',
      title: 'Sizes & Polymorphic Render',
      description:
        'Control heights bind to --control-h-xs through --control-h-lg and adapt automatically under [data-density="compact"].',
      code: `import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function ButtonSizesExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="xs">Extra small</Button>
      <Button size="sm">Small</Button>
      <Button size="default">Default</Button>
      <Button size="lg">Large</Button>
      <Button
        variant="outline"
        nativeButton={false}
        render={<a href="#docs" />}
      >
        Open guide
        <ArrowUpRight />
      </Button>
    </div>
  );
}`,
    },
  ],
  apis: [
    {
      name: 'Button',
      description: 'Interactive action control wrapping @base-ui/react/button.',
      inherits: 'ButtonPrimitive.Props (@base-ui/react/button)',
      props: [
        {
          name: 'variant',
          type: "'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'",
          defaultValue: "'default'",
          description: 'Visual style bound to semantic OKLCH surface and border tokens.',
        },
        {
          name: 'size',
          type: "'xs' | 'sm' | 'default' | 'lg' | 'icon-xs' | 'icon-sm' | 'icon' | 'icon-lg'",
          defaultValue: "'default'",
          description: 'Height and padding scale mapped to --control-h-* density tokens.',
        },
        {
          name: 'render',
          type: 'ReactElement | ((props, state) => ReactElement)',
          description: 'Base UI polymorphic render prop for composing links or custom elements.',
        },
        {
          name: 'nativeButton',
          type: 'boolean',
          defaultValue: 'true',
          description: 'Set to false when rendering a non-button host element such as an anchor.',
        },
        {
          name: 'className',
          type: 'string | ((state: ButtonPrimitive.State) => string | undefined)',
          description: 'Additional classes or Base UI state-driven className callback.',
        },
      ],
    },
    {
      name: 'buttonVariants',
      description:
        'Class Variance Authority (CVA) helper for applying button styles to other elements.',
      props: [
        {
          name: 'variant',
          type: "'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'",
          defaultValue: "'default'",
          description: 'Selects the semantic variant class set.',
        },
        {
          name: 'size',
          type: "'xs' | 'sm' | 'default' | 'lg' | 'icon-xs' | 'icon-sm' | 'icon' | 'icon-lg'",
          defaultValue: "'default'",
          description: 'Selects the density-bound height and icon sizing classes.',
        },
      ],
    },
  ],
  accessibility: {
    roles: ['button (native <button> by default, or ARIA button role when nativeButton={false})'],
    ariaNotes: [
      'Icon-only sizes (icon-xs, icon-sm, icon, icon-lg) require an accessible aria-label or sr-only text.',
      'Supports disabled, focusableWhenDisabled, aria-disabled, and aria-invalid styling states.',
    ],
    keyboard: [
      { key: 'Enter', behavior: 'Activates the button.' },
      { key: 'Space', behavior: 'Activates the button on key release.' },
    ],
    focusAndMotion: [
      'Uses explicit transition-[color,background-color,border-color,box-shadow,transform] with active:scale-[0.985].',
      'Focus ring renders via focus-visible:ring-2 focus-visible:ring-ring/45 with ring-offset-background.',
      'Global prefers-reduced-motion: reduce rule collapses transition duration to 0.01ms.',
    ],
    narrowScreenNotes: [
      'Uses shrink-0 and whitespace-nowrap; wrap button toolbars in flex-wrap containers so controls never clip on narrow viewports.',
    ],
  },
};
