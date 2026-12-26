'use client';

import { MonitorIcon, SmartphoneIcon } from 'lucide-react';
import { useState, type ReactElement, type ReactNode } from 'react';
import { CodeBlock } from '@/components/rubric/docs/code-block';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { plainResult } from '@/lib/code-tokens/result';
import type { RubricHighlightResult } from '@/lib/code-tokens/types';
import { useTheme } from '@/lib/theme';
import { cn } from '@/lib/utils';
import type { PreviewMode } from '~/catalog/catalog-types';
import { useSiteState } from '~/lib/site-state';

type StageTab = 'preview' | 'code';
type ViewportMode = 'web' | 'narrow';

interface DemoStageProps {
  readonly slug: string;
  readonly title: string;
  readonly code: string;
  readonly tokens?: RubricHighlightResult;
  readonly previewMode: PreviewMode;
  readonly children: ReactNode;
}

export function DemoStage({
  slug,
  title,
  code,
  tokens,
  previewMode,
  children,
}: DemoStageProps): ReactElement {
  const { resolvedTheme } = useTheme();
  const { preset, density } = useSiteState();
  const [activeTab, setActiveTab] = useState<StageTab>('preview');
  const [viewport, setViewport] = useState<ViewportMode>('web');

  const isNarrow = viewport === 'narrow';
  const useIframe = previewMode === 'iframe-always' || (previewMode === 'iframe' && isNarrow);
  const iframeSrc = `/preview/${encodeURIComponent(slug)}?theme=${resolvedTheme}&preset=${preset}&density=${density}`;

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => {
        if (value === 'preview' || value === 'code') {
          setActiveTab(value);
        }
      }}
      className="w-full gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList>
          <TabsTrigger value="preview">Preview</TabsTrigger>
          <TabsTrigger value="code">Code</TabsTrigger>
        </TabsList>

        {activeTab === 'preview' ? (
          <div
            role="group"
            aria-label="Preview viewport width"
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 p-0.5"
          >
            <Button
              type="button"
              variant={viewport === 'web' ? 'secondary' : 'ghost'}
              size="xs"
              aria-pressed={viewport === 'web'}
              onClick={() => {
                setViewport('web');
              }}
            >
              <MonitorIcon aria-hidden="true" />
              <span>Web</span>
            </Button>
            <Button
              type="button"
              variant={viewport === 'narrow' ? 'secondary' : 'ghost'}
              size="xs"
              aria-pressed={viewport === 'narrow'}
              onClick={() => {
                setViewport('narrow');
              }}
            >
              <SmartphoneIcon aria-hidden="true" />
              <span>Narrow (375px)</span>
            </Button>
          </div>
        ) : null}
      </div>

      <TabsContent value="preview" className="mt-0">
        <div className="overflow-x-clip rounded-xl border border-border bg-muted/20 p-4 sm:p-6">
          <div
            data-testid="demo-stage-viewport"
            className={cn(
              'mx-auto w-full rounded-lg border border-border bg-background transition-[width] duration-[var(--duration-fast)] ease-[var(--ease-out)]',
              isNarrow && 'w-[375px] max-w-full',
              useIframe ? 'overflow-hidden' : 'flex min-h-56 items-center justify-center p-6',
            )}
          >
            {useIframe ? (
              <iframe
                title={`${title} preview`}
                src={iframeSrc}
                sandbox="allow-same-origin allow-scripts"
                className={cn(
                  'block w-full border-0 bg-background',
                  previewMode === 'iframe-always' ? 'h-[36rem]' : 'h-[26rem]',
                )}
              />
            ) : (
              children
            )}
          </div>
        </div>
      </TabsContent>

      <TabsContent value="code" className="mt-0">
        <CodeBlock
          data-title={`${slug}.tsx`}
          data-lang="tsx"
          tokens={tokens ?? plainResult(code, 'tsx')}
          className="my-0"
        />
      </TabsContent>
    </Tabs>
  );
}
