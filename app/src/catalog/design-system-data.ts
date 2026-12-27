interface ColorTokenSpec {
  readonly token: string;
  readonly cssVar: string;
  readonly usage: string;
  readonly neutralLight: string;
  readonly neutralDark: string;
  readonly paperLight: string;
  readonly paperDark: string;
  readonly paperInheritsStyle?: boolean;
}

interface TypographySpec {
  readonly id: 'font-sans' | 'font-mono' | 'rubric-prose' | 'rubric-numeric';
  readonly name: string;
  readonly tokenOrClass: string;
  readonly source: string;
  readonly sample: string;
  readonly usage: string;
}

interface DensityTokenSpec {
  readonly token: string;
  readonly category: 'control-height' | 'radius';
  readonly defaultValue: string;
  readonly compactValue: string;
  readonly usage: string;
}

interface MotionPresetSpec {
  readonly name: 'snappy' | 'tactile' | 'sheet' | 'fade' | 'exit' | 'glide';
  readonly kind: 'spring' | 'tween';
  readonly parameters: string;
  readonly usage: string;
}

interface ResponsiveRuleSpec {
  readonly id: string;
  readonly title: string;
  readonly contract: string;
}

interface ForbiddenPatternSpec {
  readonly pattern: string;
  readonly category: 'package' | 'css' | 'security' | 'hygiene';
  readonly reason: string;
  readonly replacement: string;
}

export const COLOR_TOKENS: readonly ColorTokenSpec[] = [
  {
    token: 'background',
    cssVar: '--background',
    usage: 'Default page canvas and recessed control background.',
    neutralLight: 'oklch(1 0 0)',
    neutralDark: 'oklch(0.145 0 0)',
    paperLight: 'oklch(0.98 0.003 85)',
    paperDark: 'oklch(0.16 0.008 260)',
  },
  {
    token: 'foreground',
    cssVar: '--foreground',
    usage: 'Primary body text and high-contrast icons.',
    neutralLight: 'oklch(0.145 0 0)',
    neutralDark: 'oklch(0.965 0 0)',
    paperLight: 'oklch(0.19 0.008 260)',
    paperDark: 'oklch(0.94 0.004 85)',
  },
  {
    token: 'card',
    cssVar: '--card',
    usage: 'Elevated surface container background for cards and alerts.',
    neutralLight: 'oklch(1 0 0)',
    neutralDark: 'oklch(0.185 0 0)',
    paperLight: 'oklch(0.992 0.002 85)',
    paperDark: 'oklch(0.19 0.008 260)',
  },
  {
    token: 'card-foreground',
    cssVar: '--card-foreground',
    usage: 'Primary text placed on card surfaces.',
    neutralLight: 'oklch(0.145 0 0)',
    neutralDark: 'oklch(0.965 0 0)',
    paperLight: 'oklch(0.19 0.008 260)',
    paperDark: 'oklch(0.94 0.004 85)',
  },
  {
    token: 'popover',
    cssVar: '--popover',
    usage: 'Floating surface background for popovers, menus, dialogs, and sheets.',
    neutralLight: 'oklch(1 0 0)',
    neutralDark: 'oklch(0.205 0 0)',
    paperLight: 'oklch(0.992 0.002 85)',
    paperDark: 'oklch(0.21 0.009 260)',
  },
  {
    token: 'popover-foreground',
    cssVar: '--popover-foreground',
    usage: 'Primary text placed on floating popover surfaces.',
    neutralLight: 'oklch(0.145 0 0)',
    neutralDark: 'oklch(0.965 0 0)',
    paperLight: 'oklch(0.19 0.008 260)',
    paperDark: 'oklch(0.94 0.004 85)',
  },
  {
    token: 'primary',
    cssVar: '--primary',
    usage: 'Primary button fill, checked switch track, and active radio indicator border.',
    neutralLight: 'oklch(0.205 0 0)',
    neutralDark: 'oklch(0.94 0 0)',
    paperLight: 'oklch(0.19 0.008 260)',
    paperDark: 'oklch(0.94 0.004 85)',
  },
  {
    token: 'primary-foreground',
    cssVar: '--primary-foreground',
    usage: 'Foreground text and icons rendered on primary surfaces.',
    neutralLight: 'oklch(0.985 0 0)',
    neutralDark: 'oklch(0.16 0 0)',
    paperLight: 'oklch(0.98 0.003 85)',
    paperDark: 'oklch(0.16 0.008 260)',
  },
  {
    token: 'secondary',
    cssVar: '--secondary',
    usage: 'Secondary action fill and subtle pill surfaces.',
    neutralLight: 'oklch(0.965 0 0)',
    neutralDark: 'oklch(0.245 0 0)',
    paperLight: 'oklch(0.955 0.004 85)',
    paperDark: 'oklch(0.24 0.009 260)',
  },
  {
    token: 'secondary-foreground',
    cssVar: '--secondary-foreground',
    usage: 'Foreground text rendered on secondary surfaces.',
    neutralLight: 'oklch(0.205 0 0)',
    neutralDark: 'oklch(0.965 0 0)',
    paperLight: 'oklch(0.19 0.008 260)',
    paperDark: 'oklch(0.94 0.004 85)',
  },
  {
    token: 'muted',
    cssVar: '--muted',
    usage: 'Subtle backing for skeletons, kbd caps, table footers, and selected rows.',
    neutralLight: 'oklch(0.965 0 0)',
    neutralDark: 'oklch(0.245 0 0)',
    paperLight: 'oklch(0.955 0.004 85)',
    paperDark: 'oklch(0.24 0.009 260)',
  },
  {
    token: 'muted-foreground',
    cssVar: '--muted-foreground',
    usage: 'Secondary descriptions, placeholders, table headers, and metadata copy.',
    neutralLight: 'oklch(0.52 0 0)',
    neutralDark: 'oklch(0.68 0 0)',
    paperLight: 'oklch(0.49 0.008 260)',
    paperDark: 'oklch(0.68 0.006 85)',
  },
  {
    token: 'accent',
    cssVar: '--accent',
    usage: 'Interactive hover and highlighted item background.',
    neutralLight: 'oklch(0.955 0 0)',
    neutralDark: 'oklch(0.27 0 0)',
    paperLight: 'oklch(0.945 0.005 85)',
    paperDark: 'oklch(0.265 0.01 260)',
  },
  {
    token: 'accent-foreground',
    cssVar: '--accent-foreground',
    usage: 'Foreground text rendered on accented interactive surfaces.',
    neutralLight: 'oklch(0.145 0 0)',
    neutralDark: 'oklch(0.985 0 0)',
    paperLight: 'oklch(0.19 0.008 260)',
    paperDark: 'oklch(0.94 0.004 85)',
  },
  {
    token: 'destructive',
    cssVar: '--destructive',
    usage: 'Destructive actions, invalid field states, and error callout accents.',
    neutralLight: 'oklch(0.53 0.195 25)',
    neutralDark: 'oklch(0.66 0.19 25)',
    paperLight: 'oklch(0.51 0.19 25)',
    paperDark: 'oklch(0.68 0.19 25)',
  },
  {
    token: 'destructive-foreground',
    cssVar: '--destructive-foreground',
    usage: 'High-contrast text rendered over solid destructive backgrounds.',
    neutralLight: 'oklch(0.985 0 0)',
    neutralDark: 'oklch(0.985 0 0)',
    paperLight: 'oklch(0.98 0.003 85)',
    paperDark: 'oklch(0.16 0.008 260)',
  },
  {
    token: 'success',
    cssVar: '--success',
    usage: 'Positive status badges and confirmation alert borders and icons.',
    neutralLight: 'oklch(0.54 0.145 152)',
    neutralDark: 'oklch(0.70 0.145 152)',
    paperLight: 'oklch(0.54 0.145 152)',
    paperDark: 'oklch(0.70 0.145 152)',
    paperInheritsStyle: true,
  },
  {
    token: 'warning',
    cssVar: '--warning',
    usage: 'Caution badges and warning alert borders and icons.',
    neutralLight: 'oklch(0.66 0.155 75)',
    neutralDark: 'oklch(0.78 0.15 78)',
    paperLight: 'oklch(0.66 0.155 75)',
    paperDark: 'oklch(0.78 0.15 78)',
    paperInheritsStyle: true,
  },
  {
    token: 'border',
    cssVar: '--border',
    usage: 'Hairline structural dividers, card frames, and table rules.',
    neutralLight: 'oklch(0.91 0 0)',
    neutralDark: 'oklch(1 0 0 / 11%)',
    paperLight: 'oklch(0.90 0.005 85)',
    paperDark: 'oklch(0.94 0.004 85 / 12%)',
  },
  {
    token: 'input',
    cssVar: '--input',
    usage: 'Form field borders and unchecked switch tracks.',
    neutralLight: 'oklch(0.875 0 0)',
    neutralDark: 'oklch(1 0 0 / 16%)',
    paperLight: 'oklch(0.87 0.006 85)',
    paperDark: 'oklch(0.94 0.004 85 / 17%)',
  },
  {
    token: 'ring',
    cssVar: '--ring',
    usage: 'Keyboard focus-visible outline and focus ring accent.',
    neutralLight: 'oklch(0.62 0 0)',
    neutralDark: 'oklch(0.58 0 0)',
    paperLight: 'oklch(0.56 0.01 260)',
    paperDark: 'oklch(0.58 0.008 85)',
  },
  {
    token: 'chart-1',
    cssVar: '--chart-1',
    usage: 'Primary neutral-ink data series color for charts and sparklines.',
    neutralLight: 'oklch(0.32 0.015 260)',
    neutralDark: 'oklch(0.86 0.012 260)',
    paperLight: 'oklch(0.32 0.015 260)',
    paperDark: 'oklch(0.86 0.012 260)',
    paperInheritsStyle: true,
  },
  {
    token: 'chart-2',
    cssVar: '--chart-2',
    usage: 'Secondary blue data series color for comparative visualizations.',
    neutralLight: 'oklch(0.55 0.14 252)',
    neutralDark: 'oklch(0.72 0.135 252)',
    paperLight: 'oklch(0.55 0.14 252)',
    paperDark: 'oklch(0.72 0.135 252)',
    paperInheritsStyle: true,
  },
  {
    token: 'chart-3',
    cssVar: '--chart-3',
    usage: 'Tertiary emerald data series color for positive or baseline metrics.',
    neutralLight: 'oklch(0.54 0.135 162)',
    neutralDark: 'oklch(0.72 0.135 162)',
    paperLight: 'oklch(0.54 0.135 162)',
    paperDark: 'oklch(0.72 0.135 162)',
    paperInheritsStyle: true,
  },
  {
    token: 'chart-4',
    cssVar: '--chart-4',
    usage: 'Quaternary amber data series color for threshold and trend series.',
    neutralLight: 'oklch(0.64 0.15 72)',
    neutralDark: 'oklch(0.78 0.145 78)',
    paperLight: 'oklch(0.64 0.15 72)',
    paperDark: 'oklch(0.78 0.145 78)',
    paperInheritsStyle: true,
  },
  {
    token: 'chart-5',
    cssVar: '--chart-5',
    usage: 'Quinary vermilion data series color for error or alert series.',
    neutralLight: 'oklch(0.56 0.165 25)',
    neutralDark: 'oklch(0.7 0.175 25)',
    paperLight: 'oklch(0.56 0.165 25)',
    paperDark: 'oklch(0.7 0.175 25)',
    paperInheritsStyle: true,
  },
];

export const TYPOGRAPHY_SPECS: readonly TypographySpec[] = [
  {
    id: 'font-sans',
    name: 'Inter Variable',
    tokenOrClass: '--font-sans / --font-heading',
    source: '@fontsource-variable/inter (self-hosted)',
    sample: 'Precision interfaces built on neutral OKLCH tokens.',
    usage:
      'Primary sans-serif stack for headings, UI chrome, and body copy with zero external font CDNs.',
  },
  {
    id: 'font-mono',
    name: 'JetBrains Mono Variable',
    tokenOrClass: '--font-mono',
    source: '@fontsource-variable/jetbrains-mono (self-hosted)',
    sample: 'npx shadcn@latest add https://rubric.judexlabs.com/r/style.json',
    usage:
      'Monospace stack for CLI commands, OKLCH values, CSS variables, code blocks, and keycaps.',
  },
  {
    id: 'rubric-prose',
    name: 'Scoped Documentation Prose',
    tokenOrClass: '.rubric-prose',
    source: 'max-width: 68ch; line-height: 1.75; border-bottom h2',
    sample: 'Long-form heading rhythm, balanced wrapping, inline code pills, and tabular tables.',
    usage:
      'Opt-in prose wrapper enabled on /docs and disabled (prose={false}) around live UI demos.',
  },
  {
    id: 'rubric-numeric',
    name: 'Tabular Numeric Rhythm',
    tokenOrClass: '.rubric-numeric',
    source: 'font-variant-numeric: tabular-nums',
    sample: '0.145 · 0.985 · 111.11 · 888.88',
    usage:
      'Equal-width numerals for counters, version stamps, latency readouts, and aligned table columns.',
  },
];

export const DENSITY_TOKENS: readonly DensityTokenSpec[] = [
  {
    token: '--control-h-xs',
    category: 'control-height',
    defaultValue: '24px',
    compactValue: '22px',
    usage: 'Extra-small buttons and compact icon controls.',
  },
  {
    token: '--control-h-sm',
    category: 'control-height',
    defaultValue: '28px',
    compactValue: '24px',
    usage: 'Small buttons and toolbar actions.',
  },
  {
    token: '--control-h-md',
    category: 'control-height',
    defaultValue: '32px',
    compactValue: '28px',
    usage: 'Default height for buttons and single-line inputs.',
  },
  {
    token: '--control-h-lg',
    category: 'control-height',
    defaultValue: '38px',
    compactValue: '32px',
    usage: 'Prominent primary actions and hero inputs.',
  },
  {
    token: '--radius-sm',
    category: 'radius',
    defaultValue: 'calc(var(--radius) * 0.6)',
    compactValue: 'calc(var(--radius) * 0.6)',
    usage: 'Keycaps and small inline badges (base --radius: 0.5rem).',
  },
  {
    token: '--radius-md',
    category: 'radius',
    defaultValue: 'calc(var(--radius) * 0.8)',
    compactValue: 'calc(var(--radius) * 0.8)',
    usage: 'Buttons, inputs, textareas, and skeletons.',
  },
  {
    token: '--radius-lg',
    category: 'radius',
    defaultValue: 'var(--radius)',
    compactValue: 'var(--radius)',
    usage: 'Alerts, dropdown panels, and popovers.',
  },
  {
    token: '--radius-xl',
    category: 'radius',
    defaultValue: 'calc(var(--radius) * 1.4)',
    compactValue: 'calc(var(--radius) * 1.4)',
    usage: 'Cards and modal dialog surfaces.',
  },
];

export const MOTION_SPECS: readonly MotionPresetSpec[] = [
  {
    name: 'snappy',
    kind: 'spring',
    parameters: "type: 'spring', visualDuration: 0.18, bounce: 0.06",
    usage: 'Popovers, menus, tooltips, and tabs active indicator transitions.',
  },
  {
    name: 'tactile',
    kind: 'spring',
    parameters: "type: 'spring', visualDuration: 0.22, bounce: 0.16",
    usage: 'Switch thumb layout movement and radio indicator dot scale.',
  },
  {
    name: 'sheet',
    kind: 'spring',
    parameters: "type: 'spring', visualDuration: 0.26, bounce: 0.04",
    usage: 'Four-side Sheet slide-in panels and Dialog modal transitions.',
  },
  {
    name: 'fade',
    kind: 'tween',
    parameters: 'duration: 0.14, ease: [0.16, 1, 0.3, 1]',
    usage: 'Backdrop opacity fades and subtle disclosure reveals.',
  },
  {
    name: 'exit',
    kind: 'tween',
    parameters: 'duration: 0.1, ease: [0.4, 0, 1, 1]',
    usage: 'Snappy exit fades for dismissed banners, filter chips, and swapping content.',
  },
  {
    name: 'glide',
    kind: 'spring',
    parameters: "type: 'spring', visualDuration: 0.2, bounce: 0",
    usage: 'Zero-bounce HoverGlide surfaces across command palettes, menus, and pickers.',
  },
];

export const RESPONSIVE_RULES: readonly ResponsiveRuleSpec[] = [
  {
    id: 'overflow-x-clip',
    title: 'Use overflow-x: clip on document roots',
    contract:
      'Set overflow-x: clip on html and body (never overflow-x: hidden) so sticky headers and sidebars keep working while preventing horizontal scrollbars.',
  },
  {
    id: 'no-100vw',
    title: 'Avoid 100vw widths',
    contract:
      'Use w-full, max-w-full, or min-w-0 instead of 100vw so classic scrollbars never trigger horizontal overflow.',
  },
  {
    id: 'available-width',
    title: 'Respect Base UI --available-width and --available-height',
    contract:
      'Anchored popovers, menus, and tooltips constrain max-width and max-height with Base UI positioning variables on narrow viewports.',
  },
  {
    id: 'overlay-height-caps',
    title: 'Cap modal and sheet dimensions to the viewport',
    contract:
      'Dialogs and sheets stay within viewport padding and scroll internally instead of overflowing past small mobile screens.',
  },
  {
    id: 'scroll-containers',
    title: 'Wrap wide data in local horizontal scroll containers',
    contract:
      'Tables and code blocks isolate horizontal overflow inside a dedicated scroll container (overflow-x-auto or ScrollArea) with min-w-0 flex/grid parents.',
  },
];

export const FORBIDDEN_PATTERNS: readonly ForbiddenPatternSpec[] = [
  {
    pattern: 'tw-animate-css',
    category: 'package',
    reason: 'Rubric uses Motion presets and explicit CSS transitions instead of tw-animate-css.',
    replacement: '@/lib/motion (RUBRIC_MOTION + useRubricTransition)',
  },
  {
    pattern: 'shadcn/tailwind.css',
    category: 'css',
    reason: 'Rubric ships a standalone @rubric/style token layer with zero shadcn CSS coupling.',
    replacement: '@rubric/style',
  },
  {
    pattern: 'radix-ui / @radix-ui/*',
    category: 'package',
    reason: 'All interactive primitives are built directly on @base-ui/react.',
    replacement: '@base-ui/react/*',
  },
  {
    pattern: 'transition-all',
    category: 'css',
    reason: 'Animating all properties hurts layout performance and causes unintended transitions.',
    replacement: 'Explicit transition-[color,background-color,border-color,box-shadow,transform]',
  },
  {
    pattern: 'animate-in / animate-out',
    category: 'css',
    reason: 'Legacy CSS keyframe utility classes are incompatible with Motion AnimatePresence.',
    replacement: 'Motion AnimatePresence with useRubricTransition()',
  },
  {
    pattern: 'dangerouslySetInnerHTML',
    category: 'security',
    reason: 'Raw HTML injection is banned across all registry components and docs blocks.',
    replacement: 'Structured React elements or AST-based rendering',
  },
  {
    pattern: 'bg-white',
    category: 'css',
    reason: 'Hardcoded light backgrounds break dark mode and Paper/Obsidian themes.',
    replacement: 'bg-background, bg-card, or bg-popover',
  },
  {
    pattern: 'bg-zinc-*',
    category: 'css',
    reason: 'Hardcoded palette shades bypass semantic OKLCH neutral tokens.',
    replacement: 'bg-muted, bg-secondary, or bg-accent',
  },
  {
    pattern: 'emerald-* / amber-*',
    category: 'css',
    reason: 'Hardcoded semantic palette colors drift from OKLCH status tokens.',
    replacement: 'success / warning semantic tokens (border-success/40, bg-warning/12)',
  },
  {
    pattern: 'file:../ and absolute /Users/ paths',
    category: 'hygiene',
    reason: 'Registry items must remain self-contained and portable across machines.',
    replacement: '@/lib/*, @/components/ui/*, and @/components/rubric/* aliases',
  },
];
