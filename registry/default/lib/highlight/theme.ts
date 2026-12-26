import type { ThemeRegistration } from 'shiki/types';
import { RUBRIC_TOKEN_KINDS, type RubricTokenKind } from '@/lib/code-tokens/types';

export const RUBRIC_THEME_NAME = 'rubric';

const TOKEN_KIND_SET: ReadonlySet<string> = new Set(RUBRIC_TOKEN_KINDS);
const RUBRIC_VAR_PATTERN = /^var\(--rubric-code-([a-z]+)\)$/i;

function tokenRule(
  scope: readonly string[],
  kind: Exclude<RubricTokenKind, 'plain'>,
): { readonly scope: string[]; readonly settings: { readonly foreground: string } } {
  return {
    scope: [...scope],
    settings: {
      foreground: `var(--rubric-code-${kind})`,
    },
  };
}

export const rubricTheme: ThemeRegistration = {
  name: RUBRIC_THEME_NAME,
  type: 'light',
  fg: 'var(--rubric-code-plain)',
  bg: 'var(--rubric-code-bg)',
  settings: [
    tokenRule(['comment', 'punctuation.definition.comment'], 'comment'),
    tokenRule(
      ['keyword', 'storage', 'keyword.operator.new', 'keyword.operator.expression'],
      'keyword',
    ),
    tokenRule(['string', 'string punctuation.definition.string'], 'string'),
    tokenRule(['constant.numeric', 'constant.language'], 'number'),
    tokenRule(['entity.name.function', 'support.function'], 'function'),
    tokenRule(['entity.name.type', 'entity.name.class', 'support.type', 'support.class'], 'type'),
    tokenRule(['variable', 'variable.parameter'], 'variable'),
    tokenRule(
      ['variable.other.property', 'support.type.property-name', 'meta.object-literal.key'],
      'property',
    ),
    tokenRule(['entity.name.tag'], 'tag'),
    tokenRule(['entity.other.attribute-name'], 'attribute'),
    tokenRule(['punctuation', 'keyword.operator', 'meta.brace'], 'punctuation'),
    tokenRule(['string.regexp'], 'regexp'),
    tokenRule(['markup.inserted'], 'inserted'),
    tokenRule(['markup.deleted'], 'deleted'),
  ],
};

function isRubricTokenKind(value: string): value is RubricTokenKind {
  return TOKEN_KIND_SET.has(value);
}

export function kindFromColor(color: string | undefined): RubricTokenKind {
  if (color === undefined) {
    return 'plain';
  }
  const match = RUBRIC_VAR_PATTERN.exec(color);
  const candidate = match?.[1]?.toLowerCase();
  if (candidate !== undefined && isRubricTokenKind(candidate)) {
    return candidate;
  }
  return 'plain';
}
