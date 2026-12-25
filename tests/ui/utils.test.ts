import { describe, expect, it } from 'vite-plus/test';
import { cn } from '@/lib/utils';

describe('cn', () => {
  it('merges conditional classes and lets later Tailwind utilities win', () => {
    const mergeConditional = (includeHidden: boolean): string =>
      cn('px-2 py-1 text-sm', includeHidden && 'hidden', 'px-4');

    expect(mergeConditional(false)).toBe('py-1 text-sm px-4');
    expect(mergeConditional(true)).toBe('py-1 text-sm hidden px-4');
  });

  it('preserves custom CSS variable utilities without stripping them', () => {
    expect(cn('h-[var(--control-h-md)]', 'h-[var(--control-h-sm)]')).toBe(
      'h-[var(--control-h-sm)]',
    );
  });
});
