export const RUBRIC_TOKEN_KINDS = [
  'plain',
  'comment',
  'keyword',
  'string',
  'number',
  'function',
  'type',
  'variable',
  'property',
  'tag',
  'attribute',
  'punctuation',
  'regexp',
  'inserted',
  'deleted',
] as const;

export type RubricTokenKind = (typeof RUBRIC_TOKEN_KINDS)[number];

export type RubricToken = readonly [text: string, kind: RubricTokenKind];

export type RubricTokenLine = readonly RubricToken[];

export interface RubricHighlightResult {
  readonly lang: string;
  readonly lines: readonly RubricTokenLine[];
}
