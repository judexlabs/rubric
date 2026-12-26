'use client';

import { useEffect, useState, useSyncExternalStore, type ReactElement } from 'react';
import { LiveCodeBlock } from '@/components/rubric/docs/live-code-block';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

const INITIAL_INTERACTIVE_CODE = [
  "const greeting: string = 'hello rubric';",
  'export function greet(name: string): string {',
  '  return `${greeting}, ${name}`;',
  '}',
].join('\n');

const FULL_STREAM_CODE = [
  "import { LiveCodeBlock } from '@/components/rubric/docs/live-code-block';",
  '',
  'export function Example(): JSX.Element {',
  '  return <LiveCodeBlock code="const ok = true;" lang="ts" />;',
  '}',
].join('\n');

const STREAM_STEP = 16;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const query = window.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
}

function LiveCodeInteractiveDemo(): ReactElement {
  const [code, setCode] = useState(INITIAL_INTERACTIVE_CODE);

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <label className="flex flex-col gap-1.5 text-xs font-medium text-muted-foreground">
        <span>Edit TypeScript source</span>
        <Textarea
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="font-mono text-xs"
        />
      </label>
      <LiveCodeBlock
        code={code}
        lang="ts"
        data-title="playground.ts"
        showLineNumbers
        className="my-0"
      />
    </div>
  );
}

function LiveCodeStreamingDemo(): ReactElement {
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    readReducedMotion,
    () => false,
  );
  const [visibleLength, setVisibleLength] = useState(STREAM_STEP);

  useEffect(() => {
    if (prefersReducedMotion || visibleLength >= FULL_STREAM_CODE.length) {
      return;
    }
    const timer = window.setInterval(() => {
      setVisibleLength((current) => Math.min(FULL_STREAM_CODE.length, current + STREAM_STEP));
    }, 180);
    return () => {
      window.clearInterval(timer);
    };
  }, [prefersReducedMotion, visibleLength]);

  const displayedCode = prefersReducedMotion
    ? FULL_STREAM_CODE
    : FULL_STREAM_CODE.slice(0, visibleLength);

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {prefersReducedMotion
            ? 'Reduced motion active — full code shown immediately'
            : `${String(displayedCode.length)} / ${String(FULL_STREAM_CODE.length)} chars`}
        </span>
        {!prefersReducedMotion ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setVisibleLength(STREAM_STEP)}
          >
            Replay stream
          </Button>
        ) : null}
      </div>
      <LiveCodeBlock code={displayedCode} lang="tsx" data-title="stream.tsx" className="my-0" />
    </div>
  );
}

export const LIVE_CODE_BLOCK_DEMO = {
  primary: LiveCodeInteractiveDemo,
  examples: [LiveCodeStreamingDemo],
} as const;
