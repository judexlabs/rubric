export const RUBRIC_LANGUAGES = [
  'text',
  'bash',
  'css',
  'diff',
  'go',
  'html',
  'javascript',
  'json',
  'jsonc',
  'jsx',
  'markdown',
  'mdx',
  'python',
  'rust',
  'sql',
  'toml',
  'tsx',
  'typescript',
  'yaml',
] as const;

export type RubricLanguageId = (typeof RUBRIC_LANGUAGES)[number];

export const RUBRIC_LANGUAGE_ALIASES: Readonly<Record<string, RubricLanguageId>> = {
  sh: 'bash',
  shell: 'bash',
  zsh: 'bash',
  js: 'javascript',
  md: 'markdown',
  py: 'python',
  rs: 'rust',
  ts: 'typescript',
  yml: 'yaml',
  txt: 'text',
  plaintext: 'text',
};

const LANGUAGE_SET: ReadonlySet<string> = new Set(RUBRIC_LANGUAGES);

function isRubricLanguageId(value: string): value is RubricLanguageId {
  return LANGUAGE_SET.has(value);
}

export function resolveLanguage(lang: string | undefined): RubricLanguageId {
  if (lang === undefined) {
    return 'text';
  }
  const normalized = lang.trim().toLowerCase();
  if (isRubricLanguageId(normalized)) {
    return normalized;
  }
  return Object.hasOwn(RUBRIC_LANGUAGE_ALIASES, normalized)
    ? (RUBRIC_LANGUAGE_ALIASES[normalized] ?? 'text')
    : 'text';
}
