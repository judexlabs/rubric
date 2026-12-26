'use client';

import { ArrowUpRightIcon, CheckIcon, LayersIcon, SlidersHorizontalIcon } from 'lucide-react';
import { useState, type ReactElement } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Kbd } from '@/components/ui/kbd';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTheme } from '@/lib/theme';
import { useSiteState } from '~/lib/site-state';

export function PortalBento(): ReactElement {
  const { theme } = useTheme();
  const { preset, togglePreset, density, toggleDensity } = useSiteState();
  const [tokenGuardEnabled, setTokenGuardEnabled] = useState(true);
  const [reducedMotionHint, setReducedMotionHint] = useState(false);
  const [registryFilter, setRegistryFilter] = useState('@rubric/style');

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <Card className="lg:col-span-5">
        <CardHeader className="gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm font-semibold">Live Surface & Density</CardTitle>
            <Badge variant="outline" className="font-mono text-[0.6875rem]">
              {preset} · {density}
            </Badge>
          </div>
          <CardDescription>
            Every control below binds directly to semantic OKLCH variables and{' '}
            <code className="font-mono text-xs">--control-h-*</code> heights.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="outline" onClick={togglePreset}>
              Preset: {preset === 'paper' ? 'Paper' : 'Neutral'}
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={toggleDensity}>
              <SlidersHorizontalIcon className="size-3.5" aria-hidden="true" />
              <span>Density: {density === 'compact' ? 'Compact' : 'Default'}</span>
            </Button>
            <Badge variant="secondary" className="font-mono text-[0.6875rem]">
              theme:{theme}
            </Badge>
          </div>

          <Separator />

          <div className="flex flex-col gap-3">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="min-w-0">
                <span className="block text-sm font-medium text-foreground">
                  Strict token guard
                </span>
                <span className="block text-xs text-muted-foreground">
                  Reject hardcoded palette classes across registry items.
                </span>
              </span>
              <Switch
                aria-label="Strict token guard"
                checked={tokenGuardEnabled}
                onCheckedChange={setTokenGuardEnabled}
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="min-w-0">
                <span className="block text-sm font-medium text-foreground">
                  Reduced-motion preview
                </span>
                <span className="block text-xs text-muted-foreground">
                  Verify 10ms fallback timings without disabling semantics.
                </span>
              </span>
              <Switch
                aria-label="Reduced-motion preview"
                checked={reducedMotionHint}
                onCheckedChange={setReducedMotionHint}
              />
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Input
              aria-label="Registry package filter"
              value={registryFilter}
              onChange={(event) => {
                setRegistryFilter(event.target.value);
              }}
              placeholder="Filter registry item..."
              className="font-mono text-xs"
            />
            <Button type="button" size="default" variant="default">
              Add
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="default">Primary</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="success">Verified</Badge>
            <Badge variant="warning">Compact</Badge>
            <Badge variant="destructive">Forbidden</Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-4">
        <CardHeader className="gap-1.5">
          <CardTitle className="text-sm font-semibold">Spring Tabs & Inspection</CardTitle>
          <CardDescription>
            Base UI <code className="font-mono text-xs">Tabs</code> with Motion{' '}
            <code className="font-mono text-xs">snappy</code> active indicator.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Tabs defaultValue="tokens" className="w-full">
            <TabsList className="w-full">
              <TabsTrigger value="tokens" className="flex-1">
                Tokens
              </TabsTrigger>
              <TabsTrigger value="motion" className="flex-1">
                Motion
              </TabsTrigger>
              <TabsTrigger value="a11y" className="flex-1">
                A11y
              </TabsTrigger>
            </TabsList>

            <TabsContent value="tokens" className="pt-3">
              <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                <div className="flex items-center justify-between font-mono text-muted-foreground">
                  <span>--background</span>
                  <span className="text-foreground">
                    {preset === 'paper' ? 'oklch(0.98 0.003 85)' : 'oklch(1 0 0)'}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono text-muted-foreground">
                  <span>--control-h-md</span>
                  <span className="text-foreground">{density === 'compact' ? '28px' : '32px'}</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono text-muted-foreground">
                  <span>guard</span>
                  <span className="text-foreground">{tokenGuardEnabled ? 'active' : 'off'}</span>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="motion" className="pt-3">
              <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                <p className="font-medium text-foreground">RUBRIC_MOTION.snappy</p>
                <p className="mt-1 font-mono text-muted-foreground">
                  spring · visualDuration: 0.18 · bounce: 0.06
                </p>
                <p className="mt-1.5 text-muted-foreground">
                  {reducedMotionHint
                    ? 'Reduced-motion fallback active (10ms duration).'
                    : 'Honors prefers-reduced-motion: reduce automatically.'}
                </p>
              </div>
            </TabsContent>

            <TabsContent value="a11y" className="pt-3">
              <div className="rounded-lg border border-border bg-muted/40 p-3 text-xs">
                <div className="flex items-center gap-1.5 font-medium text-foreground">
                  <CheckIcon className="size-3.5 text-success" aria-hidden="true" />
                  <span>Full keyboard & ARIA parity</span>
                </div>
                <p className="mt-1 text-muted-foreground">
                  Arrow-key roving focus, <Kbd>Tab</Kbd> traversal, and high-contrast{' '}
                  <code className="font-mono">--ring</code> outlines.
                </p>
              </div>
            </TabsContent>
          </Tabs>

          <div className="mt-auto flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground">
            <span>Zero Radix · Zero tw-animate-css</span>
            <Kbd>⌘K</Kbd>
          </div>
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader className="gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm font-semibold">Overlay Bridge</CardTitle>
            <LayersIcon className="size-4 text-muted-foreground" aria-hidden="true" />
          </div>
          <CardDescription>
            Base UI portals bridged to Motion{' '}
            <code className="font-mono text-xs">AnimatePresence</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col justify-between gap-4">
          <div className="space-y-2 text-xs text-muted-foreground">
            <p className="leading-relaxed">
              Dialogs, sheets, popovers, and menus coordinate unmount timing with exit springs while
              capping dimensions to mobile viewports.
            </p>
            <p className="font-mono text-[0.75rem] text-foreground">max-h-[calc(100dvh-2rem)]</p>
          </div>

          <Dialog>
            <DialogTrigger render={<Button type="button" variant="outline" className="w-full" />}>
              <span>Inspect overlay</span>
              <ArrowUpRightIcon className="size-3.5" aria-hidden="true" />
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Motion-bridged Dialog</DialogTitle>
                <DialogDescription>
                  Base UI manages focus trapping, Escape dismissal, and scroll locking while Motion
                  drives enter/exit transitions.
                </DialogDescription>
              </DialogHeader>
              <div className="rounded-lg border border-border bg-muted/40 p-3 font-mono text-xs text-muted-foreground">
                <div>preset: {preset}</div>
                <div>density: {density}</div>
                <div>transition: RUBRIC_MOTION.snappy</div>
              </div>
              <DialogFooter>
                <DialogClose render={<Button type="button" variant="outline" />}>Close</DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  );
}
