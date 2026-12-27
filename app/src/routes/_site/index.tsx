import { createFileRoute } from '@tanstack/react-router';
import {
  ArrowRightIcon,
  BlocksIcon,
  ComponentIcon,
  FileTextIcon,
  TerminalIcon,
} from 'lucide-react';
import type { ReactElement } from 'react';
import { CopyButton } from '@/components/rubric/docs/copy-button';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { BLOCK_SCENES, COMPONENT_GROUPS } from '~/catalog/groups';
import { BLOCK_ITEMS, COMPONENT_ITEMS } from '~/catalog/index';
import { PageMdActions } from '~/components/page-md-actions';
import { PortalBento } from '~/components/portal-bento';
import { SITE_ORIGIN } from '~/config/routes';

const QUICK_INSTALL_COMMAND = `npx shadcn@latest add ${SITE_ORIGIN}/r/style.json`;

export const Route = createFileRoute('/_site/')({
  head: () => ({
    meta: [
      { title: 'Rubric — Standalone React 19 UI Registry' },
      {
        name: 'description',
        content:
          'Standalone React 19 UI registry (@rubric) built by Judex Labs on @base-ui/react, motion, Tailwind CSS v4, and pure neutral OKLCH tokens.',
      },
    ],
    links: [
      { rel: 'canonical', href: `${SITE_ORIGIN}/` },
      { rel: 'alternate', type: 'text/markdown', href: '/index.md' },
    ],
  }),
  component: PortalRouteComponent,
});

function PortalRouteComponent(): ReactElement {
  return <PortalView />;
}

export function PortalView(): ReactElement {
  return (
    <div className="mx-auto flex w-full max-w-[88rem] flex-col gap-16 px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <h1 className="text-[clamp(2rem,4.5vw,3.125rem)] leading-[1.12] font-semibold tracking-[-0.03em] text-foreground text-balance">
              Precision React 19 primitives, built on neutral OKLCH tokens.
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg text-pretty">
              Rubric (<code className="font-mono text-sm text-foreground">@rubric</code>) is a
              standalone shadcn-compatible UI registry built on{' '}
              <code className="font-mono text-sm text-foreground">@base-ui/react</code>,{' '}
              <code className="font-mono text-sm text-foreground">motion</code>, and Tailwind CSS
              v4—with zero Radix coupling, zero external font CDNs, and deterministic Markdown
              mirrors for coding agents.
            </p>
          </div>
          <PageMdActions routePath="/" />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a href="/components" className={cn(buttonVariants({ variant: 'default', size: 'lg' }))}>
            <span>Browse Components</span>
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </a>
          <a
            href="/design-system"
            className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}
          >
            <span>Explore Design System</span>
          </a>
          <a href="/icons" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }))}>
            <span>Animated Icons</span>
          </a>
          <a href="/docs" className={cn(buttonVariants({ variant: 'ghost', size: 'lg' }))}>
            <span>Read Docs</span>
          </a>
        </div>

        <div className="flex max-w-2xl items-center justify-between gap-3 rounded-lg border border-border bg-muted/40 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <TerminalIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <code className="truncate font-mono text-xs text-foreground sm:text-[0.8125rem]">
              {QUICK_INSTALL_COMMAND}
            </code>
          </div>
          <CopyButton text={QUICK_INSTALL_COMMAND} label="Copy install command" />
        </div>
      </section>

      <section aria-label="Interactive component workbench" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
            Interactive Preview
          </h2>
          <p className="text-sm text-muted-foreground">
            Switch Neutral/Paper, Light/Dark, or Compact density in the header or directly below.
          </p>
        </div>
        <PortalBento />
      </section>

      <section aria-label="Registry architecture" className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
            Two-Layer Registry Architecture
          </h2>
          <p className="text-sm text-muted-foreground">
            Copy source directly into your repository via{' '}
            <code className="font-mono text-xs">npx shadcn@latest add</code>—keep full ownership of
            every primitive and scene block.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <Card className="flex flex-col justify-between">
            <CardHeader className="gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <ComponentIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                  <CardTitle className="text-base">Layer 1 · Base Primitives</CardTitle>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  {COMPONENT_ITEMS.length} UI primitives
                </Badge>
              </div>
              <CardDescription>
                Accessible, density-bound controls and overlays across {COMPONENT_GROUPS.length}{' '}
                categories built directly on{' '}
                <code className="font-mono text-xs">@base-ui/react</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-1.5">
                {COMPONENT_GROUPS.map((group) => (
                  <Badge key={group.id} variant="secondary" className="text-xs">
                    {group.label}
                  </Badge>
                ))}
              </div>
              <div>
                <a
                  href="/components"
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-1.5')}
                >
                  <span>Inspect all components</span>
                  <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="flex flex-col justify-between">
            <CardHeader className="gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2">
                  <BlocksIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                  <CardTitle className="text-base">Layer 2 · Composable Blocks</CardTitle>
                </div>
                <Badge variant="outline" className="font-mono text-xs">
                  {BLOCK_ITEMS.length} composable blocks
                </Badge>
              </div>
              <CardDescription>
                Scene-ready modules spanning {BLOCK_SCENES.length} scenes—including the 16-file
                Documentation Kit and Application shell modules.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-1.5">
                {BLOCK_ITEMS.map((block) => (
                  <Badge key={block.slug} variant="secondary" className="font-mono text-xs">
                    {block.slug}
                  </Badge>
                ))}
              </div>
              <div>
                <a
                  href="/blocks"
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'gap-1.5')}
                >
                  <span>Inspect all blocks</span>
                  <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section
        aria-label="Agent and machine-readable mirrors"
        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-6"
      >
        <div className="max-w-xl space-y-1.5">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
            <FileTextIcon className="size-4 text-muted-foreground" aria-hidden="true" />
            <h2>Agent-First Markdown Mirrors</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Every content route serves a deterministic UTF-8{' '}
            <code className="font-mono text-xs">.md</code> mirror alongside a compact{' '}
            <code className="font-mono text-xs">/llms.txt</code> index so coding agents inspect
            exact props, tokens, and install commands without scraping DOM.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/llms.txt"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'font-mono text-xs')}
          >
            /llms.txt
          </a>
          <a
            href="/index.md"
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'font-mono text-xs')}
          >
            /index.md
          </a>
          <a
            href="/design-system.md"
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'font-mono text-xs')}
          >
            /design-system.md
          </a>
          <a
            href="/icons.md"
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'font-mono text-xs')}
          >
            /icons.md
          </a>
        </div>
      </section>
    </div>
  );
}
