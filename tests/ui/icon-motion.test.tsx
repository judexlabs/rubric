import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { motion } from 'motion/react';
import { createRef, type ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { useIconMotion, type AnimatedIconHandle, type AnimatedIconProps } from '@/lib/icon-motion';

function TestIcon({
  ref,
  size = 24,
  strokeWidth = 2,
  trigger,
  active,
  label,
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden,
  onMouseEnter,
  onMouseLeave,
  ...props
}: AnimatedIconProps): ReactElement {
  const { controls, svgProps } = useIconMotion({
    defaultTrigger: 'hover',
    trigger,
    active,
    ref,
    label,
    'aria-label': ariaLabel,
    'aria-hidden': ariaHidden,
    onMouseEnter,
    onMouseLeave,
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      {...svgProps}
      {...props}
    >
      <motion.path
        d="M5 12h14"
        variants={{
          normal: { x: 0 },
          animate: { x: [0, 2, 0], transition: { duration: 0.3 } },
        }}
        initial="normal"
        animate={controls}
      />
    </svg>
  );
}

function createFakeMatchMedia(initialMatches: boolean): {
  readonly matchMedia: (query: string) => MediaQueryList;
  readonly setMatches: (next: boolean) => void;
} {
  let matches = initialMatches;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();

  const mediaQueryList = {
    get matches(): boolean {
      return matches;
    },
    media: '(prefers-reduced-motion: reduce)',
    onchange: null,
    addEventListener: (_type: string, listener: EventListenerOrEventListenerObject): void => {
      if (typeof listener === 'function') {
        listeners.add(listener as (event: MediaQueryListEvent) => void);
      }
    },
    removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject): void => {
      if (typeof listener === 'function') {
        listeners.delete(listener as (event: MediaQueryListEvent) => void);
      }
    },
    addListener: (): void => {},
    removeListener: (): void => {},
    dispatchEvent: (): boolean => true,
  } satisfies MediaQueryList;

  return {
    matchMedia: (): MediaQueryList => mediaQueryList,
    setMatches: (next: boolean): void => {
      matches = next;
      const event = { matches: next, media: mediaQueryList.media } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}

const originalMatchMedia = window.matchMedia;

afterEach(() => {
  cleanup();
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: originalMatchMedia,
  });
});

describe('useIconMotion', () => {
  it('sets decorative aria-hidden and focusable defaults when no label is provided', () => {
    const { container } = render(<TestIcon />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
    expect(svg?.getAttribute('role')).toBeNull();
  });

  it('switches to role="img" and aria-label when label is provided', () => {
    const { container } = render(<TestIcon label="Notifications" />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('Notifications');
    expect(svg?.getAttribute('aria-hidden')).toBeNull();
    expect(svg?.getAttribute('focusable')).toBe('false');
  });

  it('forwards onMouseEnter and onMouseLeave callbacks and exposes imperative handle', () => {
    let enterCount = 0;
    let leaveCount = 0;
    const ref = createRef<AnimatedIconHandle>();

    const { container } = render(
      <TestIcon
        ref={ref}
        onMouseEnter={() => {
          enterCount += 1;
        }}
        onMouseLeave={() => {
          leaveCount += 1;
        }}
      />,
    );
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(ref.current).not.toBeNull();

    if (svg !== null) {
      fireEvent.mouseEnter(svg);
      fireEvent.mouseLeave(svg);
    }
    expect(enterCount).toBe(1);
    expect(leaveCount).toBe(1);

    expect(() => {
      ref.current?.startAnimation();
      ref.current?.startAnimation();
      ref.current?.stopAnimation();
    }).not.toThrow();
  });

  it('handles live prefers-reduced-motion changes without throwing', () => {
    const fake = createFakeMatchMedia(false);
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: fake.matchMedia,
    });

    const ref = createRef<AnimatedIconHandle>();
    const { container } = render(<TestIcon ref={ref} trigger="ambient" />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();

    expect(() => {
      ref.current?.startAnimation();
      act(() => {
        fake.setMatches(true);
      });
      ref.current?.startAnimation();
      if (svg !== null) {
        fireEvent.mouseEnter(svg);
      }
      ref.current?.stopAnimation();
    }).not.toThrow();
  });
});
