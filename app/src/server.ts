import handler from '@tanstack/react-start/server-entry';
import { renderLlmsTxt, renderRouteMarkdown, resolveMarkdownRoute } from '~/catalog/markdown';

export const SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
  ['x-content-type-options', 'nosniff'],
  ['referrer-policy', 'strict-origin-when-cross-origin'],
  ['x-frame-options', 'SAMEORIGIN'],
];

export function applySecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);

  for (const [name, value] of SECURITY_HEADERS) {
    if (!headers.has(name)) {
      headers.set(name, value);
    }
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function createServerFetch(
  fallbackHandler: (request: Request) => Promise<Response>,
): (request: Request) => Promise<Response> {
  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url);
    const { pathname, search } = url;

    if (pathname === '/.md') {
      return applySecurityHeaders(
        new Response(null, {
          status: 301,
          headers: {
            location: `/index.md${search}`,
          },
        }),
      );
    }

    if (pathname.length > 1 && pathname.endsWith('/')) {
      const normalized = pathname.replace(/\/+$/, '').replace(/^\/+/, '/') || '/';
      return applySecurityHeaders(
        new Response(null, {
          status: 301,
          headers: {
            location: `${normalized}${search}`,
          },
        }),
      );
    }

    if (pathname === '/llms.txt') {
      return applySecurityHeaders(
        new Response(renderLlmsTxt(), {
          status: 200,
          headers: {
            'content-type': 'text/markdown; charset=utf-8',
          },
        }),
      );
    }

    if (pathname.endsWith('.md')) {
      const canonicalRoute = resolveMarkdownRoute(pathname);
      if (canonicalRoute !== null) {
        const markdown = renderRouteMarkdown(canonicalRoute);
        if (markdown !== null) {
          return applySecurityHeaders(
            new Response(markdown, {
              status: 200,
              headers: {
                'content-type': 'text/markdown; charset=utf-8',
              },
            }),
          );
        }
      }

      return applySecurityHeaders(
        new Response('Not Found\n', {
          status: 404,
          headers: {
            'content-type': 'text/plain; charset=utf-8',
          },
        }),
      );
    }

    const response = await fallbackHandler(request);
    return applySecurityHeaders(response);
  };
}

const serverFetch = createServerFetch(async (request) => handler.fetch(request));

export default {
  async fetch(request: Request): Promise<Response> {
    return serverFetch(request);
  },
} satisfies ExportedHandler;
