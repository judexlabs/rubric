import type { ReactElement } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

function TabsHorizontalDemo(): ReactElement {
  return (
    <Tabs defaultValue="pnpm" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="pnpm">pnpm</TabsTrigger>
        <TabsTrigger value="npm">npm</TabsTrigger>
        <TabsTrigger value="bun">bun</TabsTrigger>
      </TabsList>
      <TabsContent
        value="pnpm"
        className="rounded-lg border border-border bg-card p-3 font-mono text-xs"
      >
        pnpm dlx shadcn@latest add https://rubric.judexlabs.com/r/tabs.json
      </TabsContent>
      <TabsContent
        value="npm"
        className="rounded-lg border border-border bg-card p-3 font-mono text-xs"
      >
        npx shadcn@latest add https://rubric.judexlabs.com/r/tabs.json
      </TabsContent>
      <TabsContent
        value="bun"
        className="rounded-lg border border-border bg-card p-3 font-mono text-xs"
      >
        bunx shadcn@latest add https://rubric.judexlabs.com/r/tabs.json
      </TabsContent>
    </Tabs>
  );
}

function TabsVerticalDemo(): ReactElement {
  return (
    <Tabs defaultValue="surface" orientation="vertical" className="w-full max-w-md">
      <TabsList>
        <TabsTrigger value="surface">Surface</TabsTrigger>
        <TabsTrigger value="motion">Motion</TabsTrigger>
        <TabsTrigger value="density">Density</TabsTrigger>
      </TabsList>
      <TabsContent
        value="surface"
        className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground"
      >
        Pure neutral OKLCH tokens with optional Paper and Obsidian overrides.
      </TabsContent>
      <TabsContent
        value="motion"
        className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground"
      >
        Shared spring presets honor prefers-reduced-motion automatically.
      </TabsContent>
      <TabsContent
        value="density"
        className="rounded-lg border border-border bg-card p-3 text-sm text-muted-foreground"
      >
        Toggle data-density="compact" to scale all control heights together.
      </TabsContent>
    </Tabs>
  );
}

export const TABS_DEMO = {
  primary: TabsHorizontalDemo,
  examples: [TabsVerticalDemo],
} as const;
