import { cleanup, render } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { BellIcon } from '@/components/rubric/icons/bell';
import { Trash2Icon, TrashIcon } from '@/components/rubric/icons/trash';
import type { AnimatedIconHandle } from '@/lib/icon-motion';
import { ICON_CATALOG_ENTRIES } from '../../app/src/catalog/icons-registry.ts';
import { ICON_CATALOG_META } from '../../app/src/catalog/icons-meta.ts';

afterEach(() => {
  cleanup();
});

describe('generated animated Lucide icons', () => {
  it('renders all 32 curated icon components with default sizing and a11y attributes', () => {
    expect(ICON_CATALOG_META).toHaveLength(32);

    for (const meta of ICON_CATALOG_META) {
      const entry = ICON_CATALOG_ENTRIES[meta.name];
      expect(entry, `missing entry for ${meta.name}`).toBeDefined();
      const Icon = entry!.component;
      const { container, unmount } = render(<Icon />);
      const svg = container.querySelector('svg');
      expect(svg, `missing svg for ${meta.name}`).not.toBeNull();
      expect(svg?.getAttribute('width')).toBe('24');
      expect(svg?.getAttribute('height')).toBe('24');
      expect(svg?.getAttribute('aria-hidden')).toBe('true');
      expect(svg?.getAttribute('focusable')).toBe('false');
      unmount();
    }
  });

  it('forwards size, strokeWidth, label, Trash2Icon alias, and imperative handle', () => {
    expect(Trash2Icon).toBe(TrashIcon);

    const ref = createRef<AnimatedIconHandle>();
    const { container } = render(<BellIcon ref={ref} size={32} strokeWidth={1.5} label="Alerts" />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('width')).toBe('32');
    expect(svg?.getAttribute('height')).toBe('32');
    expect(svg?.getAttribute('stroke-width')).toBe('1.5');
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Alerts');
    expect(svg?.getAttribute('aria-hidden')).toBeNull();

    expect(() => {
      ref.current?.startAnimation();
      ref.current?.stopAnimation();
    }).not.toThrow();
  });
});
