import rehypeShikiFromHighlighter from '@shikijs/rehype/core';
import type { ShikiTransformer } from 'shiki/types';
import {
  RUBRIC_LANGUAGE_ALIASES,
  RUBRIC_LANGUAGES,
  resolveLanguage,
} from '@/lib/code-tokens/language';
import { getRubricHighlighter } from '@/lib/highlight/highlighter';
import { kindFromColor, RUBRIC_THEME_NAME } from '@/lib/highlight/theme';

type RehypeHighlighter = Parameters<typeof rehypeShikiFromHighlighter>[0];
type HastRoot = Parameters<ReturnType<typeof rehypeShikiFromHighlighter>>[0];
type ShikiTransformerFn = ReturnType<typeof rehypeShikiFromHighlighter>;
type HastChild = HastRoot['children'][number];
type HastElement = Extract<HastChild, { readonly type: 'element' }>;

export interface RehypeRubricCodeOptions {
  readonly langs?: readonly string[];
}

type LineRange = readonly [start: number, end: number];

interface ParsedCodeMeta {
  readonly title: string | undefined;
  readonly showLineNumbers: boolean;
  readonly highlightRanges: readonly LineRange[];
}

const TITLE_PATTERN = /(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/;
const QUOTED_ATTR_PATTERN = /\b[a-zA-Z0-9_-]+=(?:"[^"]*"|'[^']*')/g;
const LINE_RANGE_BLOCK_PATTERN = /(?:^|\s)\{([0-9,\s-]+)\}(?=\s|$)/g;
const LINE_NUMBER_RANGE_PATTERN = /^(\d+)\s*-\s*(\d+)$/;
const LINE_NUMBER_SINGLE_PATTERN = /^\d+$/;
const SHOW_LINE_NUMBERS_PATTERN = /(?:^|\s)showLineNumbers(?:\s|$)/;
const COLOR_DECL_PATTERN = /(?:^|;)\s*color\s*:\s*([^;]+)/i;

const parsedMetaCache = new WeakMap<object, ParsedCodeMeta>();

function parseHighlightRanges(unquotedMeta: string): LineRange[] {
  const ranges: LineRange[] = [];
  for (const match of unquotedMeta.matchAll(LINE_RANGE_BLOCK_PATTERN)) {
    const body = match[1];
    if (body === undefined) {
      continue;
    }
    for (const rawPart of body.split(',')) {
      const part = rawPart.trim();
      const rangeMatch = LINE_NUMBER_RANGE_PATTERN.exec(part);
      if (rangeMatch !== null) {
        const start = Number(rangeMatch[1]);
        const end = Number(rangeMatch[2]);
        if (
          Number.isSafeInteger(start) &&
          Number.isSafeInteger(end) &&
          start >= 1 &&
          end >= start
        ) {
          ranges.push([start, end]);
        }
        continue;
      }
      if (LINE_NUMBER_SINGLE_PATTERN.test(part)) {
        const line = Number(part);
        if (Number.isSafeInteger(line) && line >= 1) {
          ranges.push([line, line]);
        }
      }
    }
  }
  return ranges;
}

function parseCodeMeta(meta: object | undefined): ParsedCodeMeta {
  if (meta !== undefined) {
    const cached = parsedMetaCache.get(meta);
    if (cached !== undefined) {
      return cached;
    }
  }
  const raw =
    meta !== undefined && '__raw' in meta && typeof meta.__raw === 'string' ? meta.__raw : '';
  const titleMatch = TITLE_PATTERN.exec(raw);
  const rawTitle = titleMatch?.[1] ?? titleMatch?.[2];
  const title = rawTitle !== undefined && rawTitle.length > 0 ? rawTitle : undefined;
  const unquoted = raw.replaceAll(QUOTED_ATTR_PATTERN, ' ');
  const parsed: ParsedCodeMeta = {
    title,
    showLineNumbers: SHOW_LINE_NUMBERS_PATTERN.test(unquoted),
    highlightRanges: parseHighlightRanges(unquoted),
  };
  if (meta !== undefined) {
    parsedMetaCache.set(meta, parsed);
  }
  return parsed;
}

function extractColorFromStyle(style: unknown): string | undefined {
  if (typeof style !== 'string') {
    return undefined;
  }
  const match = COLOR_DECL_PATTERN.exec(style);
  return match?.[1]?.trim();
}

function isPlainSpan(node: HastElement['children'][number]): node is HastElement {
  if (node.type !== 'element' || node.tagName !== 'span') {
    return false;
  }
  const props = node.properties;
  if ('data-line' in props || 'class' in props) {
    return false;
  }
  const className = props['className'];
  return className === undefined || (Array.isArray(className) && className.length === 0);
}

function unwrapPlainSpans(lineNode: HastElement): void {
  const nextChildren: HastElement['children'] = [];
  const pushNode = (child: HastElement['children'][number]): void => {
    const prev = nextChildren.at(-1);
    if (child.type === 'text' && prev?.type === 'text') {
      nextChildren[nextChildren.length - 1] = {
        type: 'text',
        value: prev.value + child.value,
      };
      return;
    }
    nextChildren.push(child);
  };
  for (const child of lineNode.children) {
    if (isPlainSpan(child)) {
      for (const grandChild of child.children) {
        pushNode(grandChild);
      }
    } else {
      pushNode(child);
    }
  }
  lineNode.children = nextChildren;
}

const rubricCodeTransformer: ShikiTransformer = {
  name: 'rubric:code',
  pre(node) {
    delete node.properties['style'];
    delete node.properties['class'];
    node.properties['className'] = ['rubric-code'];
    node.properties['data-lang'] = resolveLanguage(this.options.lang);
    const meta = parseCodeMeta(this.options.meta);
    if (meta.title !== undefined) {
      node.properties['data-title'] = meta.title;
    }
    if (meta.showLineNumbers) {
      node.properties['data-line-numbers'] = '';
    }
  },
  line(node, line) {
    delete node.properties['style'];
    delete node.properties['class'];
    delete node.properties['className'];
    node.properties['data-line'] = '';
    const meta = parseCodeMeta(this.options.meta);
    if (meta.highlightRanges.some(([start, end]) => line >= start && line <= end)) {
      node.properties['data-highlighted'] = '';
    }
  },
  span(node) {
    const kind = kindFromColor(extractColorFromStyle(node.properties['style']));
    delete node.properties['style'];
    delete node.properties['class'];
    delete node.properties['className'];
    if (kind !== 'plain') {
      node.properties['className'] = [`rc-${kind}`];
    }
  },
  code(node) {
    for (const child of node.children) {
      if (child.type === 'element' && child.tagName === 'span' && 'data-line' in child.properties) {
        unwrapPlainSpans(child);
      }
    }
  },
};

function wrapHighlighter(highlighter: RehypeHighlighter): RehypeHighlighter {
  return {
    codeToHast: highlighter.codeToHast.bind(highlighter),
    loadLanguage: highlighter.loadLanguage.bind(highlighter),
    getLoadedLanguages() {
      const all = highlighter.getLoadedLanguages();
      const loadedCanonical = new Set<string>();
      for (const name of all) {
        if (!Object.hasOwn(RUBRIC_LANGUAGE_ALIASES, name)) {
          loadedCanonical.add(name);
        }
      }
      return all.filter(
        (name) =>
          !Object.hasOwn(RUBRIC_LANGUAGE_ALIASES, name) ||
          loadedCanonical.has(resolveLanguage(name)),
      );
    },
  };
}

export function rehypeRubricCode(
  options?: RehypeRubricCodeOptions,
): (tree: HastRoot, file: unknown) => Promise<void> {
  const langs = options?.langs !== undefined ? [...options.langs] : RUBRIC_LANGUAGES;
  let transformerPromise: Promise<ShikiTransformerFn> | undefined;

  function loadTransformer(): Promise<ShikiTransformerFn> {
    if (transformerPromise === undefined) {
      transformerPromise = getRubricHighlighter(langs)
        .then((highlighter) =>
          rehypeShikiFromHighlighter(wrapHighlighter(highlighter), {
            theme: RUBRIC_THEME_NAME,
            defaultLanguage: 'text',
            fallbackLanguage: 'text',
            transformers: [rubricCodeTransformer],
          }),
        )
        .catch((error: unknown) => {
          transformerPromise = undefined;
          throw error;
        });
    }
    return transformerPromise;
  }

  return async (tree: HastRoot, file: unknown): Promise<void> => {
    const transformer = await loadTransformer();
    await (transformer as (node: HastRoot, vfile: unknown) => unknown)(tree, file);
  };
}
