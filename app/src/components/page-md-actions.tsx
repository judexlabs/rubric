'use client';

import { AlertCircle, ArrowUpRightIcon, Check, ChevronDownIcon, Copy } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { RUBRIC_MOTION, useRubricTransition } from '@/lib/motion';
import { renderRouteMarkdown } from '~/catalog/markdown';
import { getMarkdownPathForRoute } from '~/config/routes';
import { buildPageAiLinks } from '~/lib/page-md-links';

type CopyStatus = 'idle' | 'copied' | 'error';

const RESET_DELAY_MS = 2000;

export interface PageMdActionsProps {
  readonly routePath: string;
  readonly writeText?: (value: string) => Promise<void>;
}

async function writeToClipboard(
  text: string,
  customWriteText?: (value: string) => Promise<void>,
): Promise<void> {
  if (customWriteText !== undefined) {
    await customWriteText(text);
    return;
  }
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    throw new Error('Clipboard API is unavailable');
  }
  await navigator.clipboard.writeText(text);
}

function MarkdownIcon(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 text-muted-foreground"
      aria-hidden="true"
    >
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M6 15V9l2.5 3L11 9v6" />
      <path d="M16.5 9v6" />
      <path d="M14.5 13l2 2 2-2" />
    </svg>
  );
}

function OpenAiIcon(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="size-4 text-muted-foreground"
      aria-hidden="true"
    >
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.493zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
  );
}

function ClaudeIcon(): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="size-4 text-muted-foreground"
      aria-hidden="true"
    >
      <path d="M12 2.5v19M2.5 12h19M5.28 5.28l13.44 13.44M18.72 5.28L5.28 18.72M8.36 3.22l7.28 17.56M20.78 8.36L3.22 15.64M15.64 3.22L8.36 20.78M20.78 15.64L3.22 8.36" />
    </svg>
  );
}

export function PageMdActions({ routePath, writeText }: PageMdActionsProps): ReactElement | null {
  const mdPath = getMarkdownPathForRoute(routePath);
  const markdown = mdPath !== null ? renderRouteMarkdown(routePath) : null;

  const [status, setStatus] = useState<CopyStatus>('idle');
  const [announcement, setAnnouncement] = useState('');
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const announceToggleRef = useRef(false);
  const mountedRef = useRef(true);
  const iconTransition = useRubricTransition(RUBRIC_MOTION.tactile);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (resetTimerRef.current !== null) {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
    };
  }, []);

  const scheduleReset = useCallback((): void => {
    if (resetTimerRef.current !== null) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      resetTimerRef.current = null;
      if (mountedRef.current) {
        setStatus('idle');
        setAnnouncement('');
      }
    }, RESET_DELAY_MS);
  }, []);

  const announceMessage = useCallback((message: string): void => {
    // WHY: Toggle a trailing NBSP so screen readers re-announce identical consecutive copy results.
    const suffix = announceToggleRef.current ? '\u00A0' : '';
    announceToggleRef.current = !announceToggleRef.current;
    setAnnouncement(`${message}${suffix}`);
  }, []);

  const handleCopy = useCallback(async (): Promise<void> => {
    if (markdown === null) {
      return;
    }
    try {
      await writeToClipboard(markdown, writeText);
      if (!mountedRef.current) {
        return;
      }
      setStatus('copied');
      announceMessage('Copied page Markdown');
      scheduleReset();
    } catch {
      if (!mountedRef.current) {
        return;
      }
      setStatus('error');
      announceMessage('Copy failed');
      scheduleReset();
    }
  }, [announceMessage, markdown, scheduleReset, writeText]);

  if (mdPath === null || markdown === null) {
    return null;
  }

  const links = buildPageAiLinks(mdPath);
  const buttonLabel =
    status === 'copied' ? 'Copied' : status === 'error' ? 'Copy failed' : 'Copy Page';

  return (
    <div className="inline-flex items-center">
      <Button
        type="button"
        variant="outline"
        size="sm"
        data-copy-status={status}
        onClick={() => {
          void handleCopy();
        }}
        className="rounded-r-none border-r-0 focus-visible:z-10"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={status}
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.72 }}
            transition={iconTransition}
            className="inline-flex items-center justify-center"
          >
            {status === 'copied' ? (
              <Check className="size-3.5" aria-hidden="true" />
            ) : status === 'error' ? (
              <AlertCircle className="size-3.5" aria-hidden="true" />
            ) : (
              <Copy className="size-3.5" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
        <span>{buttonLabel}</span>
      </Button>

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </span>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              aria-label="More page options"
              className="rounded-l-none focus-visible:z-10"
            />
          }
        >
          <ChevronDownIcon className="size-3.5" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48">
          <DropdownMenuItem
            className="cursor-pointer no-underline"
            render={<a href={mdPath} target="_blank" rel="noopener noreferrer" />}
          >
            <MarkdownIcon />
            <span>View as Markdown</span>
            <span className="sr-only"> (opens in a new tab)</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer no-underline"
            render={<a href={links.chatGptUrl} target="_blank" rel="noopener noreferrer" />}
          >
            <OpenAiIcon />
            <span>Open in ChatGPT</span>
            <ArrowUpRightIcon
              className="ml-auto size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="sr-only"> (opens in a new tab)</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            className="cursor-pointer no-underline"
            render={<a href={links.claudeUrl} target="_blank" rel="noopener noreferrer" />}
          >
            <ClaudeIcon />
            <span>Open in Claude</span>
            <ArrowUpRightIcon
              className="ml-auto size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="sr-only"> (opens in a new tab)</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
