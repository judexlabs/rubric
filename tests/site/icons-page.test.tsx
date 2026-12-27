import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { afterEach, describe, expect, it } from 'vite-plus/test';
import { TooltipProvider } from '@/components/ui/tooltip';
import { RubricMotionProvider } from '@/lib/motion';
import { ThemeProvider } from '@/lib/theme';
import { SiteStateProvider } from '~/lib/site-state';
import { IconsIndexView } from '~/routes/_site/icons';

function TestWrapper({ children }: { readonly children: ReactElement }): ReactElement {
  return (
    <ThemeProvider storage={null} initialTheme="light">
      <SiteStateProvider>
        <RubricMotionProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </RubricMotionProvider>
      </SiteStateProvider>
    </ThemeProvider>
  );
}

afterEach(() => {
  cleanup();
});

describe('IconsIndexView (/icons)', () => {
  it('renders all 32 icons, filters by alias and archetype, toggles Active and Replay All, and opens detail dialog', async () => {
    const user = userEvent.setup();
    render(
      <TestWrapper>
        <IconsIndexView />
      </TestWrapper>,
    );

    expect(screen.getByRole('button', { name: /All \(32\)/i })).toBeDefined();
    expect(screen.getByRole('button', { name: /bell/i })).toBeDefined();
    expect(screen.getByRole('button', { name: /loader-circle/i })).toBeDefined();

    const searchInput = screen.getByRole('searchbox', { name: /Filter icons/i });
    await user.type(searchInput, 'trash-2');
    expect(screen.getByRole('button', { name: /trash/i })).toBeDefined();
    expect(screen.queryByRole('button', { name: /\bbell\b/i })).toBeNull();

    await user.clear(searchInput);
    await user.click(screen.getByRole('button', { name: /Ambient \(/i }));
    expect(screen.getByRole('button', { name: /loader-circle/i })).toBeDefined();
    expect(screen.queryByRole('button', { name: /\bbell\b/i })).toBeNull();

    await user.click(screen.getByRole('button', { name: /All \(32\)/i }));
    await user.click(screen.getByRole('button', { name: /^Active$/i }));
    await user.click(screen.getByRole('button', { name: /Replay All/i }));

    await user.click(screen.getByRole('button', { name: /\bbell\b/i }));
    expect(
      screen.getByText('npx shadcn@latest add https://rubric.judexlabs.com/r/icon-bell.json'),
    ).toBeDefined();
    expect(screen.getByText(/export function BellIcon/)).toBeDefined();
  });
});
