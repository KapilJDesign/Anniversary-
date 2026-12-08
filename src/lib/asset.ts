/**
 * Turns a path from /public, such as "/photos/library/a.jpg", into a URL that works wherever the site
 * is served from. The dev server and Cloudflare serve it from "/", while GitHub Pages serves it from a
 * folder (the Pages build uses a relative base), so the leading slash cannot be hard-coded.
 */
export function asset(path: string): string {
  const base = import.meta.env.BASE_URL
  return `${base.endsWith('/') ? base : `${base}/`}${path.replace(/^\/+/, '')}`
}
