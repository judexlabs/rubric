import { describe, expect, it } from 'vite-plus/test';
import { renderLlmsTxt } from '~/catalog/markdown';
import { THEME_INIT_SCRIPT, parsePreviewSearch } from '~/lib/theme-init';
import { SECURITY_HEADERS, applySecurityHeaders, createServerFetch } from '~/server';

function createTestServer() {
  const calls: string[] = [];
  const fetch = createServerFetch(async (request) => {
    calls.push(new URL(request.url).pathname);
    return new Response('<html><body>ok</body></html>', {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
      },
    });
  });

  return { fetch, calls };
}

function expectSecurityHeaders(response: Response): void {
  expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
  expect(response.headers.get('x-frame-options')).toBe('SAMEORIGIN');
}

describe('SECURITY_HEADERS & applySecurityHeaders', () => {
  it('defines nosniff, strict-origin-when-cross-origin, and SAMEORIGIN', () => {
    expect(SECURITY_HEADERS).toEqual([
      ['x-content-type-options', 'nosniff'],
      ['referrer-policy', 'strict-origin-when-cross-origin'],
      ['x-frame-options', 'SAMEORIGIN'],
    ]);
  });

  it('applies missing security headers without overwriting existing ones', () => {
    const response = applySecurityHeaders(
      new Response('ok', {
        status: 200,
        headers: { 'x-frame-options': 'DENY' },
      }),
    );

    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(response.headers.get('x-frame-options')).toBe('DENY');
  });
});

describe('createServerFetch', () => {
  it('redirects trailing-slash paths with 301 and preserves query string', async () => {
    const { fetch, calls } = createTestServer();
    const response = await fetch(
      new Request('https://rubric.judexlabs.com/components/button/?tab=api'),
    );

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('/components/button?tab=api');
    expectSecurityHeaders(response);
    expect(calls).toHaveLength(0);
  });

  it('collapses leading slashes to prevent protocol-relative open redirects', async () => {
    const { fetch, calls } = createTestServer();
    const response = await fetch(new Request('https://rubric.judexlabs.com//evil.com/'));

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('/evil.com');
    expectSecurityHeaders(response);
    expect(calls).toHaveLength(0);
  });

  it('redirects GET /.md to /index.md with 301', async () => {
    const { fetch, calls } = createTestServer();
    const response = await fetch(new Request('https://rubric.judexlabs.com/.md'));

    expect(response.status).toBe(301);
    expect(response.headers.get('location')).toBe('/index.md');
    expectSecurityHeaders(response);
    expect(calls).toHaveLength(0);
  });

  it('serves GET /index.md with 200 text/markdown starting with "# "', async () => {
    const { fetch, calls } = createTestServer();
    const response = await fetch(new Request('https://rubric.judexlabs.com/index.md'));
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
    expect(body.startsWith('# ')).toBe(true);
    expectSecurityHeaders(response);
    expect(calls).toHaveLength(0);
  });

  it('serves GET /components/button.md with 200 text/markdown starting with "# "', async () => {
    const { fetch, calls } = createTestServer();
    const response = await fetch(new Request('https://rubric.judexlabs.com/components/button.md'));
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
    expect(body.startsWith('# ')).toBe(true);
    expectSecurityHeaders(response);
    expect(calls).toHaveLength(0);
  });

  it('serves GET /llms.txt with 200 text/markdown matching renderLlmsTxt()', async () => {
    const { fetch, calls } = createTestServer();
    const response = await fetch(new Request('https://rubric.judexlabs.com/llms.txt'));
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/markdown; charset=utf-8');
    expect(body).toBe(renderLlmsTxt());
    expectSecurityHeaders(response);
    expect(calls).toHaveLength(0);
  });

  it('returns 404 text/plain (never HTML) for unknown .md paths', async () => {
    const { fetch, calls } = createTestServer();
    const response = await fetch(
      new Request('https://rubric.judexlabs.com/components/nonexistent.md'),
    );
    const body = await response.text();

    expect(response.status).toBe(404);
    expect(response.headers.get('content-type')).toBe('text/plain; charset=utf-8');
    expect(body).not.toContain('<html');
    expectSecurityHeaders(response);
    expect(calls).toHaveLength(0);
  });

  it('delegates canonical HTML routes to fallbackHandler and attaches security headers', async () => {
    const { fetch, calls } = createTestServer();
    const response = await fetch(new Request('https://rubric.judexlabs.com/components/button'));

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/html; charset=utf-8');
    expectSecurityHeaders(response);
    expect(calls).toEqual(['/components/button']);
  });
});

describe('parsePreviewSearch & THEME_INIT_SCRIPT', () => {
  it('falls back to safe defaults for malformed preview query params', () => {
    expect(
      parsePreviewSearch({
        theme: 'evil',
        preset: '<script>',
        density: 'huge',
      }),
    ).toEqual({
      theme: 'light',
      preset: 'neutral',
      density: 'default',
    });
  });

  it('accepts valid preview query params', () => {
    expect(
      parsePreviewSearch({
        theme: 'dark',
        preset: 'paper',
        density: 'compact',
      }),
    ).toEqual({
      theme: 'dark',
      preset: 'paper',
      density: 'compact',
    });
  });

  it('branches on location.pathname.startsWith("/preview/") in THEME_INIT_SCRIPT', () => {
    expect(THEME_INIT_SCRIPT).toContain("location.pathname.startsWith('/preview/')");
    expect(THEME_INIT_SCRIPT).toContain('URLSearchParams');
    expect(THEME_INIT_SCRIPT).toContain('rubric-theme');
  });
});
