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
import {
  COLOR_TOKENS,
  DENSITY_TOKENS,
  FORBIDDEN_PATTERNS,
  MOTION_SPECS,
  RESPONSIVE_RULES,
  TYPOGRAPHY_SPECS,
} from '~/catalog/design-system-data';
import { useSiteState } from '~/lib/site-state';

const NUMERIC_RHYTHM_ROWS = [
  { metric: 'Neutral dark canvas', value: '0.145', timing: '111.11 ms', count: '1,111' },
  { metric: 'Paper light canvas', value: '0.980', timing: '888.88 ms', count: '8,888' },
  { metric: 'Snappy spring duration', value: '0.180', timing: '180.00 ms', count: '2,048' },
  { metric: 'Sheet spring duration', value: '0.260', timing: '260.00 ms', count: '4,096' },
] as const;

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

export function TypographySection(): ReactElement {
  return (
    <section id="typography" className="scroll-mt-20 space-y-4">
      <div>
        <h2 className="text-xl font-semibold tracking-[-0.02em] text-foreground">
          Typography &amp; Numeric Rhythm
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Self-hosted <code className="font-mono text-xs">@fontsource-variable/inter</code> and{' '}
          <code className="font-mono text-xs">@fontsource-variable/jetbrains-mono</code> pair with
          scoped <code className="font-mono text-xs">.rubric-prose</code> and{' '}
          <code className="font-mono text-xs">.rubric-numeric</code> utilities—with zero external
          font CDNs.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="gap-1">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm">Self-Hosted Font Specimens</CardTitle>
              <Badge variant="outline" className="font-mono text-[0.6875rem]">
                @fontsource-variable
              </Badge>
            </div>
            <CardDescription>
              Variable stacks bound to <code className="font-mono text-xs">--font-sans</code> and{' '}
              <code className="font-mono text-xs">--font-mono</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {TYPOGRAPHY_SPECS.slice(0, 2).map((spec) => (
              <div
                key={spec.id}
                className="space-y-1 rounded-lg border border-border bg-muted/30 p-3"
              >
                <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                  <span>{spec.name}</span>
                  <code>{spec.tokenOrClass}</code>
                </div>
                <p
                  className={
                    spec.id === 'font-mono'
                      ? 'font-mono text-xs text-foreground'
                      : 'font-sans text-base font-semibold tracking-[-0.02em] text-foreground'
                  }
                >
                  {spec.sample}
                </p>
                <p className="text-xs text-muted-foreground">{spec.usage}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="gap-1">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm">Scoped Prose Specimen</CardTitle>
              <Badge variant="secondary" className="font-mono text-[0.6875rem]">
                .rubric-prose
              </Badge>
            </div>
            <CardDescription>
              Long-form styling capped at <code className="font-mono text-xs">68ch</code> that stays
              isolated from live demos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div
              data-testid="rubric-prose-specimen"
              className="rubric-prose rounded-lg border border-border bg-muted/30 p-4 text-sm"
            >
              <h3 className="mt-0!">Design-system prose rhythm</h3>
              <p>
                Inline code like <code>data-density=&quot;compact&quot;</code> inherits subtle
                border framing while links retain crisp underline offsets.
              </p>
              <blockquote className="mb-0!">
                Set <code>prose=&#123;false&#125;</code> on <code>DocsLayout</code> when rendering
                interactive component canvases.
              </blockquote>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="gap-1">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm">Tabular-Nums Alignment Demo</CardTitle>
            <Badge variant="outline" className="font-mono text-[0.6875rem]">
              .rubric-numeric
            </Badge>
          </div>
          <CardDescription>
            Equal-width <code className="font-mono text-xs">tabular-nums</code> columns keep narrow
            digits (<code className="font-mono text-xs">1</code>) aligned with wide digits (
            <code className="font-mono text-xs">8</code>).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveTable label="Tabular numeric alignment specimen">
            <thead>
              <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
                <th className="px-3 py-2 font-medium">Specimen</th>
                <th className="px-3 py-2 text-right font-medium">Lightness / Sec</th>
                <th className="px-3 py-2 text-right font-medium">Timing</th>
                <th className="px-3 py-2 text-right font-medium">Samples</th>
              </tr>
            </thead>
            <tbody className="rubric-numeric" data-testid="rubric-numeric-specimen">
              {NUMERIC_RHYTHM_ROWS.map((row) => (
                <tr key={row.metric} className="border-b border-border last:border-b-0">
                  <td className="px-3 py-2 text-xs text-foreground">{row.metric}</td>
                  <td className="px-3 py-2 text-right font-mono text-xs text-foreground">
                    {row.value}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs text-muted-foreground">
                    {row.timing}
                  </td>
                  <td className="px-3 py-2 text-right font-sans text-xs font-medium text-foreground">
                    {row.count}
                  </td>
                </tr>
              ))}
            </tbody>
          </ResponsiveTable>
        </CardContent>
      </Card>

      <ResponsiveTable label="Typography and numeric rhythm tokens">
        <thead>
          <tr className="border-b border-border bg-muted/50 text-left text-xs text-muted-foreground">
            <th className="px-3 py-2.5 font-medium">Specimen</th>
            <th className="px-3 py-2.5 font-medium">Token / Class</th>
            <th className="px-3 py-2.5 font-medium">Source / Rule</th>
            <th className="px-3 py-2.5 font-medium">Usage</th>
          </tr>
        </thead>
        <tbody>
          {TYPOGRAPHY_SPECS.map((spec) => (
            <tr key={spec.id} className="border-b border-border last:border-b-0">
              <td className="px-3 py-2.5 text-xs font-medium whitespace-nowrap text-foreground">
                {spec.name}
              </td>
              <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-foreground">
                {spec.tokenOrClass}
              </td>
              <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">{spec.source}</td>
              <td className="px-3 py-2.5 text-xs text-muted-foreground">{spec.usage}</td>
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
              spec.name === 'fade'
                ? { opacity: 0.25 }
                : spec.name === 'exit'
                  ? { opacity: 1, y: 0 }
                  : spec.name === 'glide'
                    ? { x: toggled ? 0 : 56 }
                    : { x: toggled ? 0 : 48, scale: 0.92 }
            }
            animate={
              spec.name === 'fade'
                ? { opacity: 1 }
                : spec.name === 'exit'
                  ? { opacity: 0.15, y: 4 }
                  : spec.name === 'glide'
                    ? { x: toggled ? 56 : 0 }
                    : { x: toggled ? 48 : 0, scale: 1 }
            }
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
          Six named transitions from <code className="font-mono text-xs">@/lib/motion</code> govern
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
