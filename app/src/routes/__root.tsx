import { HeadContent, Outlet, Scripts, createRootRoute, useNavigate } from '@tanstack/react-router';
import { useCallback, type ReactElement, type ReactNode } from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { RubricMotionProvider } from '@/lib/motion';
import { ThemeProvider } from '@/lib/theme';
import { NotFoundView } from '~/components/not-found-view';
import { SiteFooter } from '~/components/site-footer';
import { SiteHeader } from '~/components/site-header';
import { SiteStateProvider } from '~/lib/site-state';
import { THEME_INIT_SCRIPT } from '~/lib/theme-init';
import appCss from '../styles/globals.css?url';

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'color-scheme', content: 'light dark' },
      { title: 'Rubric — React 19 UI Registry' },
    ],
    links: [{ rel: 'stylesheet', href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootOutlet,
  notFoundComponent: RootNotFound,
});

function RootShell({ children }: { readonly children: ReactNode }): ReactElement {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body className="min-h-svh bg-background text-foreground antialiased">
        <RubricMotionProvider>
          <TooltipProvider>
            <div className="isolate flex min-h-svh flex-col">{children}</div>
          </TooltipProvider>
        </RubricMotionProvider>
        <Scripts />
      </body>
    </html>
  );
}

function RootOutlet(): ReactElement {
  return <Outlet />;
}

function RootNotFound(): ReactElement {
  const navigate = useNavigate();
  const handleNavigate = useCallback(
    (href: string): void => {
      void navigate({ href });
    },
    [navigate],
  );

  return (
    <ThemeProvider>
      <SiteStateProvider>
        <SiteHeader pathname="/404" onNavigate={handleNavigate} />
        <main id="main" className="flex flex-1 flex-col">
          <NotFoundView />
        </main>
        <SiteFooter />
      </SiteStateProvider>
    </ThemeProvider>
  );
}
