import { serveAsset } from './assets'
import { clearedCookie, createSession, hasValidSession, passwordMatches, sessionCookie } from './auth'
import { lockPage } from './lock-page'

export interface Env {
  ASSETS: Fetcher
  /** Set with `npx wrangler secret put SITE_PASSWORD`. Never commit it. */
  SITE_PASSWORD?: string
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const baseHeaders = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
}

function json(body: unknown, status: number, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...baseHeaders, ...extra },
  })
}

function text(body: string, status: number, extra: Record<string, string> = {}): Response {
  return new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', ...baseHeaders, ...extra } })
}

async function unlock(request: Request, url: URL, secret: string): Promise<Response> {
  if (request.method !== 'POST') return json({ ok: false }, 405, { Allow: 'POST' })
  const origin = request.headers.get('Origin')
  if (origin && origin !== url.origin) return json({ ok: false }, 403)

  let password = ''
  try {
    const body = await request.text()
    if (body.length > 512) return json({ ok: false }, 413)
    password = String((JSON.parse(body) as { password?: unknown }).password ?? '')
  } catch {
    return json({ ok: false }, 400)
  }

  if (!(await passwordMatches(password, secret))) {
    await sleep(700)
    return json({ ok: false }, 401)
  }

  const token = await createSession(secret)
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(token, url.protocol === 'https:') })
}

const wantsPage = (request: Request): boolean =>
  request.method === 'GET' && (request.headers.get('Accept') ?? '').includes('text/html')

/** Icons and the manifest hold nothing personal. They are served before the password so "Add to Home Screen" works. */
const PUBLIC_FILES = /^\/(favicon\.svg|manifest\.webmanifest|icons\/[\w.-]+\.png)$/

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url)
    const secret = env.SITE_PASSWORD

    // Fail closed: with no password configured, nothing is served.
    if (!secret) return text('This site is not set up yet. Add the SITE_PASSWORD secret.', 503)

    if (url.pathname === '/__unlock') return unlock(request, url, secret)

    if (url.pathname === '/__lock') {
      return new Response(null, {
        status: 302,
        headers: { Location: '/', 'Set-Cookie': clearedCookie(url.protocol === 'https:'), ...baseHeaders },
      })
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') return text('Method not allowed', 405, { Allow: 'GET, HEAD' })

    if (url.pathname === '/robots.txt') {
      return text('User-agent: *\nDisallow: /\n', 200, { 'Cache-Control': 'public, max-age=86400' })
    }

    if (PUBLIC_FILES.test(url.pathname)) return serveAsset(request, env)

    if (!(await hasValidSession(request, secret))) {
      return wantsPage(request) ? lockPage() : text('Locked', 401)
    }

    return serveAsset(request, env)
  },
} satisfies ExportedHandler<Env>
