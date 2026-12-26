import type { HighlighterCore } from 'shiki/types';
import {
  RUBRIC_LANGUAGE_ALIASES,
  resolveLanguage,
  type RubricLanguageId,
} from '@/lib/code-tokens/language';
import { normalizeCode, plainResult } from '@/lib/code-tokens/result';
import type { RubricHighlightResult, RubricToken, RubricTokenLine } from '@/lib/code-tokens/types';
import { LANGUAGE_LOADERS } from '@/lib/highlight/languages';
import { kindFromColor, RUBRIC_THEME_NAME, rubricTheme } from '@/lib/highlight/theme';

export const MAX_HIGHLIGHT_CHARS = 100_000;

let highlighterPromise: Promise<HighlighterCore> | undefined;
const loadedLanguages = new Map<Exclude<RubricLanguageId, 'text'>, Promise<void>>();
let hasWarned = false;

function isProduction(): boolean {
  const runtimeProcess: unknown = Reflect.get(globalThis, 'process');
  if (typeof runtimeProcess !== 'object' || runtimeProcess === null) {
    return false;
  }
  const env: unknown = Reflect.get(runtimeProcess, 'env');
  if (typeof env !== 'object' || env === null) {
    return false;
  }
  return Reflect.get(env, 'NODE_ENV') === 'production';
}

function warnOnce(message: string, error: unknown): void {
  if (hasWarned || isProduction()) {
    return;
  }
  hasWarned = true;
  console.warn(message, error);
}

async function createHighlighter(): Promise<HighlighterCore> {
  const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
    import('shiki/core'),
    import('shiki/engine/javascript'),
  ]);
  return createHighlighterCore({
    themes: [rubricTheme],
    langs: [],
    engine: createJavaScriptRegexEngine(),
    langAlias: { ...RUBRIC_LANGUAGE_ALIASES },
  });
}

function ensureLanguage(
  highlighter: HighlighterCore,
  id: Exclude<RubricLanguageId, 'text'>,
): Promise<void> {
  const existing = loadedLanguages.get(id);
  if (existing !== undefined) {
    return existing;
  }
  const task = LANGUAGE_LOADERS[id]()
    .then((mod) => highlighter.loadLanguage(mod.default))
    .catch((error: unknown) => {
      loadedLanguages.delete(id);
      throw error;
    });
  loadedLanguages.set(id, task);
  return task;
}

export async function getRubricHighlighter(langs?: readonly string[]): Promise<HighlighterCore> {
  if (highlighterPromise === undefined) {
    highlighterPromise = createHighlighter().catch((error: unknown) => {
      highlighterPromise = undefined;
      throw error;
    });
  }
  const highlighter = await highlighterPromise;
  if (langs !== undefined && langs.length > 0) {
    const loads: Promise<void>[] = [];
    for (const rawLang of langs) {
      const id = resolveLanguage(rawLang);
      if (id !== 'text') {
        loads.push(ensureLanguage(highlighter, id));
      }
    }
    await Promise.all(loads);
  }
  return highlighter;
}

export async function highlightCode(code: string, lang?: string): Promise<RubricHighlightResult> {
  const normalized = normalizeCode(code);
  const id = resolveLanguage(lang);
  if (id === 'text' || normalized.length > MAX_HIGHLIGHT_CHARS) {
    return plainResult(normalized, id);
  }

  try {
    const highlighter = await getRubricHighlighter([id]);
    const tokenResult = highlighter.codeToTokens(normalized, {
      lang: id,
      theme: RUBRIC_THEME_NAME,
    });
    const lines: RubricTokenLine[] = tokenResult.tokens.map((line) => {
      const mapped: RubricToken[] = [];
      for (const token of line) {
        if (token.content.length === 0) {
          continue;
        }
        mapped.push([token.content, kindFromColor(token.color)]);
      }
      return mapped;
    });
    return { lang: id, lines };
  } catch (error: unknown) {
    warnOnce(
      `[rubric/highlight] Failed to highlight "${id}" code; falling back to plain text.`,
      error,
    );
    return plainResult(normalized, id);
  }
}
