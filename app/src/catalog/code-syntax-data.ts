import type { RubricHighlightResult, RubricTokenKind } from '@/lib/code-tokens/types';

export interface CodeSyntaxTokenSpec {
  readonly kind: Exclude<RubricTokenKind, 'plain'>;
  readonly cssVar: string;
  readonly usage: string;
}

export const CODE_SYNTAX_TOKENS: readonly CodeSyntaxTokenSpec[] = [
  {
    kind: 'comment',
    cssVar: '--rubric-code-comment',
    usage: 'Comments and comment punctuation (rendered italic).',
  },
  {
    kind: 'keyword',
    cssVar: '--rubric-code-keyword',
    usage: 'Language keywords, storage modifiers, and operator keywords.',
  },
  {
    kind: 'string',
    cssVar: '--rubric-code-string',
    usage: 'String literals and string delimiter punctuation.',
  },
  {
    kind: 'number',
    cssVar: '--rubric-code-number',
    usage: 'Numeric and constant language literals (booleans, null, undefined).',
  },
  {
    kind: 'function',
    cssVar: '--rubric-code-function',
    usage: 'Function declarations, calls, and built-in support functions.',
  },
  {
    kind: 'type',
    cssVar: '--rubric-code-type',
    usage: 'Type names, interfaces, classes, and component identifiers.',
  },
  {
    kind: 'variable',
    cssVar: '--rubric-code-variable',
    usage: 'Variables, parameters, and local bindings.',
  },
  {
    kind: 'property',
    cssVar: '--rubric-code-property',
    usage: 'Object literal keys, properties, and JSON/YAML property names.',
  },
  {
    kind: 'tag',
    cssVar: '--rubric-code-tag',
    usage: 'HTML, XML, and intrinsic JSX tag names.',
  },
  {
    kind: 'attribute',
    cssVar: '--rubric-code-attribute',
    usage: 'HTML and JSX attribute names.',
  },
  {
    kind: 'punctuation',
    cssVar: '--rubric-code-punctuation',
    usage: 'Braces, operators, delimiters, and structural punctuation.',
  },
  {
    kind: 'regexp',
    cssVar: '--rubric-code-regexp',
    usage: 'Regular expression literals.',
  },
  {
    kind: 'inserted',
    cssVar: '--rubric-code-inserted',
    usage: 'Inserted diff text (lines also receive --rubric-code-inserted-bg).',
  },
  {
    kind: 'deleted',
    cssVar: '--rubric-code-deleted',
    usage: 'Deleted diff text (lines also receive --rubric-code-deleted-bg).',
  },
];

export const CODE_SYNTAX_SAMPLE_TOKENS: RubricHighlightResult = {
  lang: 'tsx',
  lines: [
    [['// Token theme preview', 'comment']],
    [
      ['const', 'keyword'],
      [' ', 'plain'],
      ['re', 'variable'],
      [' ', 'plain'],
      ['=', 'punctuation'],
      [' ', 'plain'],
      ['/^rc-/', 'regexp'],
      [';', 'punctuation'],
    ],
    [
      ['type', 'keyword'],
      [' ', 'plain'],
      ['Meta', 'type'],
      [' ', 'plain'],
      ['= {', 'punctuation'],
      [' ', 'plain'],
      ['id', 'property'],
      [': ', 'punctuation'],
      ['number', 'type'],
      [' };', 'punctuation'],
    ],
    [
      ['function', 'keyword'],
      [' ', 'plain'],
      ['view', 'function'],
      ['(', 'punctuation'],
      ['m', 'variable'],
      [': ', 'punctuation'],
      ['Meta', 'type'],
      [') {', 'punctuation'],
    ],
    [
      ['  ', 'plain'],
      ['const', 'keyword'],
      [' ', 'plain'],
      ['label', 'variable'],
      [' ', 'plain'],
      ['=', 'punctuation'],
      [' ', 'plain'],
      ["'ok'", 'string'],
      [';', 'punctuation'],
    ],
    [
      ['  ', 'plain'],
      ['return', 'keyword'],
      [' <', 'punctuation'],
      ['Tag', 'tag'],
      [' ', 'plain'],
      ['n', 'attribute'],
      ['={', 'punctuation'],
      ['42', 'number'],
      ['} ', 'punctuation'],
      ['id', 'attribute'],
      ['={', 'punctuation'],
      ['m', 'variable'],
      ['.', 'punctuation'],
      ['id', 'property'],
      ['} />;', 'punctuation'],
    ],
    [['}', 'punctuation']],
    [],
    [["- const mode = 'shiki';", 'deleted']],
    [["+ const mode = 'tokens';", 'inserted']],
  ],
};
