import type { ReactElement } from 'react';
import { Callout } from '@/components/rubric/docs/callout';

function CalloutSemanticTonesDemo(): ReactElement {
  return (
    <div className="flex w-full max-w-lg flex-col">
      <Callout type="note" className="my-2">
        Neutral OKLCH chrome adapts cleanly to Light, Dark, and Paper presets.
      </Callout>
      <Callout type="tip" className="my-2">
        Use compact density to scale control heights consistently across dense toolbars.
      </Callout>
      <Callout type="caution" className="my-2">
        Keep reduced-motion fallbacks intact whenever customizing spring presets.
      </Callout>
      <Callout type="danger" className="my-2">
        Never bypass URL sanitization when rendering untrusted search results.
      </Callout>
    </div>
  );
}

function CalloutCustomTitleDemo(): ReactElement {
  return (
    <div className="w-full max-w-lg">
      <Callout type="note" title="Registry verification" className="my-0">
        Run <code>pnpm registry:check</code> after editing any file under{' '}
        <code>registry/default/</code> to confirm all manifest entries stay aligned.
      </Callout>
    </div>
  );
}

export const CALLOUT_DEMO = {
  primary: CalloutSemanticTonesDemo,
  examples: [CalloutCustomTitleDemo],
} as const;
