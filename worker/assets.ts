import type { Env } from './index'

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
].join('; ')

function cacheControl(pathname: string): string {
  // Built files have hashed names, so they never change.
  if (pathname.startsWith('/assets/')) return 'private, max-age=31536000, immutable'
  if (/^\/(photos|media|icons)\//.test(pathname)) return 'private, max-age=86400'
  return 'private, no-cache'
}

export function secureHeaders(source: Headers, url: URL): Headers {
  const headers = new Headers(source)
  headers.set('X-Content-Type-Options', 'nosniff')
  headers.set('X-Frame-Options', 'DENY')
  headers.set('Referrer-Policy', 'no-referrer')
  headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), interest-cohort=()')
  headers.set('Cache-Control', cacheControl(url.pathname))
  headers.set('Vary', 'Cookie')
  if (url.protocol === 'https:') headers.set('Strict-Transport-Security', 'max-age=31536000')
  if ((headers.get('Content-Type') ?? '').includes('text/html')) headers.set('Content-Security-Policy', CSP)
  return headers
}

/**
 * Serves part of a file when the browser asks for a byte range. Cloudflare's static assets ignore
 * Range requests, but Safari on iPhone needs them to play audio and video, so /media/ goes through here.
 */
async function rangeResponse(request: Request, response: Response, headers: Headers): Promise<Response> {
  headers.set('Accept-Ranges', 'bytes')

  const range = request.method === 'GET' ? request.headers.get('Range') : null
  const match = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim())
  const ifRange = request.headers.get('If-Range')
  const changed = ifRange !== null && ifRange !== response.headers.get('ETag')
  const ignored =
    !match ||
    (match[1] === '' && match[2] === '') ||
    (match[1] !== '' && match[2] !== '' && Number(match[2]) < Number(match[1]))

  if (ignored || changed) return new Response(response.body, { status: 200, headers })

  const bytes = await response.arrayBuffer()
  const size = bytes.byteLength
  const start = match[1] === '' ? Math.max(0, size - Number(match[2])) : Number(match[1])
  const end = match[1] === '' || match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1)

  if (start >= size || size === 0) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes' } })
  }

  headers.set('Content-Range', `bytes ${start}-${end}/${size}`)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(bytes.slice(start, end + 1), { status: 206, headers })
}

const MEDIA_TYPES: Record<string, string> = {
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
}

/** If a media file comes back with a generic type, name it from its extension so the page can recognise it. */
function genericMediaType(pathname: string, current: string | null): string | null {
  if (current && !current.startsWith('application/octet-stream')) return null
  return MEDIA_TYPES[pathname.split('.').pop()?.toLowerCase() ?? ''] ?? null
}

export async function serveAsset(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  const response = await env.ASSETS.fetch(request)
  const headers = secureHeaders(response.headers, url)
  const readable = request.method === 'GET' || request.method === 'HEAD'

  if (url.pathname.startsWith('/media/') && response.status === 200 && readable) {
    const type = genericMediaType(url.pathname, headers.get('Content-Type'))
    if (type) headers.set('Content-Type', type)
    return rangeResponse(request, response, headers)
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
