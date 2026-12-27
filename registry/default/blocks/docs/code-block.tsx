'use client';

import { TextWrap } from 'lucide-react';
import {
  isValidElement,
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from 'react';
import { CopyButton } from '@/components/rubric/docs/copy-button';
import { Button } from '@/components/ui/button';
import { resolveLanguage } from '@/lib/code-tokens/language';
import { renderTokenLines } from '@/lib/code-tokens/render';
import { resultToText } from '@/lib/code-tokens/result';
import type { RubricHighlightResult } from '@/lib/code-tokens/types';
import { cn } from '@/lib/utils';

export interface CodeBlockProps extends ComponentProps<'pre'> {
  readonly 'data-title'?: string;
  readonly 'data-lang'?: string;
  readonly tokens?: RubricHighlightResult;
  readonly showLineNumbers?: boolean;
  readonly highlightLines?: readonly number[];
  readonly wrap?: boolean;
  readonly defaultWrap?: boolean;
  readonly onWrapChange?: (wrapped: boolean) => void;
  readonly showWrapToggle?: boolean;
  readonly wrapLabel?: string;
}

function extractTextContent(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractTextContent).join('');
  }
  if (isValidElement<{ readonly children?: ReactNode }>(node)) {
    return extractTextContent(node.props.children);
  }
  return '';
}

function extractLanguageFromChildren(node: ReactNode): string | undefined {
  if (!isValidElement<{ readonly className?: string }>(node)) {
    return undefined;
  }
  const className = node.props.className;
  if (typeof className !== 'string') {
    return undefined;
  }
  const match = /\blanguage-([a-zA-Z0-9_-]+)/.exec(className);
  return match?.[1];
}

export function CodeBlock({
  className,
  children,
  'data-title': dataTitle,
  'data-lang': dataLang,
  'aria-label': ariaLabel,
  tokens,
  showLineNumbers,
  highlightLines,
  wrap,
  defaultWrap = false,
  onWrapChange,
  showWrapToggle = true,
  wrapLabel = 'Wrap lines',
  ...preProps
}: CodeBlockProps): ReactElement {
  const [uncontrolledWrap, setUncontrolledWrap] = useState(defaultWrap);
  const isWrapped = wrap ?? uncontrolledWrap;

  const hasTokens = tokens !== undefined;
  if (
    hasTokens &&
    children !== undefined &&
    children !== null &&
    children !== false &&
    globalThis.process?.env?.NODE_ENV !== 'production'
  ) {
    console.warn('CodeBlock received both `tokens` and `children`; rendering `tokens`.');
  }

  const codeText = hasTokens
    ? resultToText(tokens)
    : extractTextContent(children).replace(/\r?\n$/, '');
  const lang = hasTokens
    ? resolveLanguage(tokens.lang)
    : resolveLanguage(dataLang ?? extractLanguageFromChildren(children));
  const headerLabel = dataTitle ?? (lang !== 'text' ? lang : undefined);
  const regionLabel =
    ariaLabel ?? (headerLabel !== undefined ? `${headerLabel} code block` : 'Code block');

  const handleToggleWrap = (): void => {
    const nextWrap = !isWrapped;
    if (wrap === undefined) {
      setUncontrolledWrap(nextWrap);
    }
    onWrapChange?.(nextWrap);
  };

  const wrapToggleButton = showWrapToggle ? (
    <Button
      type="button"
      size="icon-sm"
      variant={
        headerLabel !== undefined
          ? isWrapped
            ? 'outline'
            : 'ghost'
          : isWrapped
            ? 'secondary'
            : 'outline'
      }
      aria-pressed={isWrapped}
      aria-label={wrapLabel}
      title={wrapLabel}
      data-slot="code-block-wrap-toggle"
      onClick={handleToggleWrap}
      className={cn(
        headerLabel !== undefined ? isWrapped && 'shadow-2xs' : isWrapped && 'border-foreground/25',
      )}
    >
      <TextWrap aria-hidden="true" />
    </Button>
  ) : null;

  return (
    <div
      data-slot="code-block"
      className="group/code-block relative my-5 overflow-hidden rounded-lg border border-border bg-(--rubric-code-bg)"
    >
      {headerLabel !== undefined ? (
        <div
          data-slot="code-block-header"
          className="flex h-9 items-center justify-between gap-3 border-b border-border bg-muted/70 pr-1.5 pl-3.5"
        >
          <span className="truncate font-mono text-xs text-muted-foreground">{headerLabel}</span>
          <div data-slot="code-block-actions" className="flex shrink-0 items-center gap-1">
            {wrapToggleButton}
            <CopyButton text={codeText} />
          </div>
        </div>
      ) : (
        <div
          data-slot="code-block-actions"
          className="absolute top-2 right-2 z-10 flex items-center gap-1"
        >
          {wrapToggleButton}
          <CopyButton text={codeText} variant="outline" />
        </div>
      )}
      <pre
        data-slot="code-block-pre"
        role="region"
        tabIndex={0}
        aria-label={regionLabel}
        data-title={dataTitle}
        data-lang={lang}
        data-line-numbers={showLineNumbers ? '' : undefined}
        data-wrap={isWrapped ? '' : undefined}
        className={cn(
          'rubric-scroll overflow-x-auto px-4 py-3.5 font-mono text-[0.8125rem] leading-6 text-foreground outline-none',
          'focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset',
          isWrapped && 'whitespace-pre-wrap [overflow-wrap:anywhere]',
          headerLabel === undefined && (showWrapToggle ? 'pr-20' : 'pr-12'),
          className,
        )}
        {...preProps}
      >
        {hasTokens ? <code>{renderTokenLines(tokens, { highlightLines })}</code> : children}
      </pre>
    </div>
  );
}
