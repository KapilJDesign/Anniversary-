const encoder = new TextEncoder()

export const COOKIE_NAME = 'oul_session'
const SESSION_SECONDS = 60 * 60 * 24 * 60

/** Passwords are matched ignoring case and surrounding spaces, so phone auto-capitalisation never locks her out. */
const normalise = (value: string): string => value.trim().toLowerCase()

const sha256 = (value: string): Promise<ArrayBuffer> => crypto.subtle.digest('SHA-256', encoder.encode(value))

/** Compares fixed-length digests in constant time, so response timing reveals nothing about the password. */
export async function passwordMatches(input: string, secret: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256(normalise(input)), sha256(normalise(secret))])
  return crypto.subtle.timingSafeEqual(a, b)
}

function hmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(`our-little-universe|${normalise(secret)}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  )
}

function toBase64Url(bytes: ArrayBuffer): string {
  let binary = ''
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(binary, (char) => char.charCodeAt(0))
}

/** A signed, expiring token. Changing the password invalidates every existing session. */
export async function createSession(secret: string): Promise<string> {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS
  const signature = await crypto.subtle.sign('HMAC', await hmacKey(secret), encoder.encode(`session|${expires}`))
  return `${expires}.${toBase64Url(signature)}`
}

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) return rest.join('=')
  }
  return null
}

export async function hasValidSession(request: Request, secret: string): Promise<boolean> {
  const token = readCookie(request.headers.get('Cookie'), COOKIE_NAME)
  if (!token) return false
  const [expiresText, signature] = token.split('.')
  const expires = Number(expiresText)
  if (!signature || !Number.isInteger(expires) || expires < Math.floor(Date.now() / 1000)) return false
  try {
    return await crypto.subtle.verify(
      'HMAC',
      await hmacKey(secret),
      fromBase64Url(signature),
      encoder.encode(`session|${expires}`),
    )
  } catch {
    return false
  }
}

export function sessionCookie(token: string, secure: boolean): string {
  return `${COOKIE_NAME}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`
}

export function clearedCookie(secure: boolean): string {
  return `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`
}
