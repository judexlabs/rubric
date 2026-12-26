'use client';

import { PlayIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { useState, type ReactElement } from 'react';
import { ResponsiveTable } from '@/components/rubric/docs/responsive-table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';
import {
  COLOR_TOKENS,
  DENSITY_TOKENS,
  FORBIDDEN_PATTERNS,
  MOTION_SPECS,
  RESPONSIVE_RULES,
} from '~/catalog/design-system-data';
import { useSiteState } from '~/lib/site-state';

const TOP_LEVEL_MOBILE_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Design System', href: '/design-system' },
  { label: 'Components', href: '/components' },
  { label: 'Blocks', href: '/blocks' },
  { label: 'Docs', href: '/docs' },
] as const;

export function DocsMobileSheetTop({
  currentHref,
}: {
  readonly currentHref: string;
}): ReactElement {
  const { preset, togglePreset, density, toggleDensity } = useSiteState();

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Primary mobile navigation" className="flex flex-col gap-0.5">
        {TOP_LEVEL_MOBILE_LINKS.map((item) => {
          const active =
            item.href === '/'
              ? currentHref === '/'
              : currentHref === item.href || currentHref.startsWith(`${item.href}/`);
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-sm font-medium no-underline transition-colors',
                active
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
              )}
            >
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="flex flex-wrap gap-1.5">
        <Button type="button" variant="outline" size="xs" onClick={togglePreset}>
          {preset === 'paper' ? 'Preset: Paper' : 'Preset: Neutral'}
        </Button>
        <Button type="button" variant="outline" size="xs" onClick={toggleDensity}>
          {density === 'compact' ? 'Density: Compact' : 'Density: Default'}
        </Button>
      </div>
    </div>
  );
}

export function ColorTokensSection(): ReactElement {
  const { preset, togglePreset } = useSiteState();

  return (
    <section id="colors" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
            Color &amp; Surface Tokens
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            All {COLOR_TOKENS.length} semantic OKLCH tokens shipped in{' '}
            <code className="font-mono text-xs">@rubric/style</code> with optional warm Paper /
            Obsidian overrides in <code className="font-mono text-xs">@rubric/theme-paper</code>.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={togglePreset}>
          Active preset: {preset === 'paper' ? 'Paper' : 'Neutral'}
        </Button>
      </div>

      <ResponsiveTable label="Semantic OKLCH color tokens">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
            <th className="px-3 py-2.5 font-medium">Token</th>
            <th className="px-3 py-2.5 font-medium">Neutral Light</th>
            <th className="px-3 py-2.5 font-medium">Neutral Dark</th>
            <th className="px-3 py-2.5 font-medium">Paper Light</th>
            <th className="px-3 py-2.5 font-medium">Paper Dark</th>
            <th className="px-3 py-2.5 font-medium">Usage</th>
          </tr>
        </thead>
        <tbody>
          {COLOR_TOKENS.map((item) => (
            <tr
              key={item.token}
              data-testid="color-token-row"
              className="border-b border-border last:border-b-0"
            >
              <td className="px-3 py-2.5 align-top whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block size-4 shrink-0 rounded-xs border border-border"
                    style={{ backgroundColor: `var(${item.cssVar})` }}
                  />
                  <div className="flex flex-col">
                    <span className="font-medium text-foreground">{item.token}</span>
                    <code className="font-mono text-[0.6875rem] text-muted-foreground">
                      {item.cssVar}
                    </code>
                  </div>
                </div>
              </td>
              <td className="px-3 py-2.5 align-top font-mono text-xs whitespace-nowrap text-muted-foreground">
                {item.neutralLight}
              </td>
              <td className="px-3 py-2.5 align-top font-mono text-xs whitespace-nowrap text-muted-foreground">
                {item.neutralDark}
              </td>
              <td className="px-3 py-2.5 align-top font-mono text-xs whitespace-nowrap text-muted-foreground">
                {item.paperLight}
              </td>
              <td className="px-3 py-2.5 align-top font-mono text-xs whitespace-nowrap text-muted-foreground">
                {item.paperDark}
              </td>
              <td className="min-w-[14rem] px-3 py-2.5 align-top text-xs text-muted-foreground">
                {item.usage}
              </td>
            </tr>
          ))}
        </tbody>
      </ResponsiveTable>
    </section>
  );
}

export function DensityRadiiSection(): ReactElement {
  const { density, toggleDensity } = useSiteState();

  return (
    <section id="density" className="scroll-mt-20 space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
            Density &amp; Radii
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Set <code className="font-mono text-xs">data-density=&quot;compact&quot;</code> on{' '}
            <code className="font-mono text-xs">&lt;html&gt;</code> or any subtree to tighten
            control heights without rewriting component classes.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={toggleDensity}>
          Active density: {density === 'compact' ? 'Compact' : 'Default'}
        </Button>
      </div>

      <Card>
        <CardHeader className="gap-1">
          <CardTitle className="text-sm">Live Control Height Specimen</CardTitle>
          <CardDescription>
            Toggle Compact mode to inspect <code className="font-mono text-xs">--control-h-*</code>{' '}
            updates in place.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2.5">
          <Button type="button" size="xs" variant="outline">
            xs ({density === 'compact' ? '22px' : '24px'})
          </Button>
          <Button type="button" size="sm" variant="outline">
            sm ({density === 'compact' ? '24px' : '28px'})
          </Button>
          <Button type="button" size="default" variant="default">
            md ({density === 'compact' ? '28px' : '32px'})
          </Button>
          <Button type="button" size="lg" variant="secondary">
            lg ({density === 'compact' ? '32px' : '38px'})
          </Button>
          <Input
            aria-label="Density height specimen input"
            defaultValue="Height bound to --control-h-md"
            className="max-w-56 text-xs"
          />
        </CardContent>
      </Card>

      <ResponsiveTable label="Density and radius tokens">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
            <th className="px-3 py-2.5 font-medium">Token</th>
            <th className="px-3 py-2.5 font-medium">Category</th>
            <th className="px-3 py-2.5 font-medium">Default</th>
            <th className="px-3 py-2.5 font-medium">Compact</th>
            <th className="px-3 py-2.5 font-medium">Usage</th>
          </tr>
        </thead>
        <tbody>
          {DENSITY_TOKENS.map((item) => (
            <tr key={item.token} className="border-b border-border last:border-b-0">
              <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-foreground">
                {item.token}
              </td>
              <td className="px-3 py-2.5 whitespace-nowrap">
                <Badge variant="outline" className="font-mono text-[0.6875rem]">
                  {item.category}
                </Badge>
              </td>
              <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-muted-foreground">
                {item.defaultValue}
              </td>
              <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-muted-foreground">
                {item.compactValue}
              </td>
              <td className="px-3 py-2.5 text-xs text-muted-foreground">{item.usage}</td>
            </tr>
          ))}
        </tbody>
      </ResponsiveTable>
    </section>
  );
}

function MotionPresetCard({
  spec,
}: {
  readonly spec: (typeof MOTION_SPECS)[number];
}): ReactElement {
  const [replayCount, setReplayCount] = useState(0);
  const transition = useRubricTransition(RUBRIC_MOTION[spec.name]);
  const toggled = replayCount % 2 === 1;

  return (
    <Card>
      <CardHeader className="gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="font-mono text-sm">RUBRIC_MOTION.{spec.name}</CardTitle>
          <Badge variant="secondary" className="font-mono text-[0.6875rem]">
            {spec.kind}
          </Badge>
        </div>
        <CardDescription className="font-mono text-xs">{spec.parameters}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-xs text-muted-foreground">{spec.usage}</p>

        <div className="flex h-12 items-center rounded-md border border-border bg-muted/40 px-3">
          <motion.div
            key={replayCount}
            initial={
              spec.name === 'fade' ? { opacity: 0.25 } : { x: toggled ? 0 : 48, scale: 0.92 }
            }
            animate={spec.name === 'fade' ? { opacity: 1 } : { x: toggled ? 48 : 0, scale: 1 }}
            transition={transition}
            className="h-6 w-14 rounded-sm bg-primary"
          />
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          data-replay-count={String(replayCount)}
          onClick={() => {
            setReplayCount((count) => count + 1);
          }}
          className="self-start"
        >
          <PlayIcon className="size-3.5" aria-hidden="true" />
          <span>Replay {spec.name}</span>
        </Button>
      </CardContent>
    </Card>
  );
}

export function MotionPlaygroundSection(): ReactElement {
  return (
    <section id="motion" className="scroll-mt-20 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">Motion System</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Four named transitions from <code className="font-mono text-xs">@/lib/motion</code> govern
          every interactive primitive and overlay. Reduced-motion users receive automatic 10ms
          fallbacks.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {MOTION_SPECS.map((spec) => (
          <MotionPresetCard key={spec.name} spec={spec} />
        ))}
      </div>
    </section>
  );
}

export function ResponsiveContractsSection(): ReactElement {
  return (
    <section id="responsive" className="scroll-mt-20 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
          Responsive &amp; Narrow-Viewport Contracts
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Layout invariants verified across desktop and narrow 375px mobile viewports.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {RESPONSIVE_RULES.map((rule) => (
          <Card key={rule.id}>
            <CardHeader className="gap-1">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-sm">{rule.title}</CardTitle>
                <Badge variant="outline" className="font-mono text-[0.6875rem]">
                  {rule.id}
                </Badge>
              </div>
              <CardDescription className="text-xs leading-relaxed">{rule.contract}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function ArchitecturalInvariantsSection(): ReactElement {
  return (
    <section id="invariants" className="scroll-mt-20 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
          Architectural Invariants
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Patterns explicitly rejected by Rubric&apos;s AST verification scripts and lint suite.
        </p>
      </div>

      <ResponsiveTable label="Forbidden patterns and replacements">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
            <th className="px-3 py-2.5 font-medium">Forbidden Pattern</th>
            <th className="px-3 py-2.5 font-medium">Category</th>
            <th className="px-3 py-2.5 font-medium">Reason</th>
            <th className="px-3 py-2.5 font-medium">Replacement</th>
          </tr>
        </thead>
        <tbody>
          {FORBIDDEN_PATTERNS.map((item) => (
            <tr key={item.pattern} className="border-b border-border last:border-b-0">
              <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-foreground">
                {item.pattern}
              </td>
              <td className="px-3 py-2.5 whitespace-nowrap">
                <Badge variant="destructive" className="font-mono text-[0.6875rem]">
                  {item.category}
                </Badge>
              </td>
              <td className="px-3 py-2.5 text-xs text-muted-foreground">{item.reason}</td>
              <td className="px-3 py-2.5 font-mono text-xs text-foreground">{item.replacement}</td>
            </tr>
          ))}
        </tbody>
      </ResponsiveTable>
    </section>
  );
}
