/**
 * The page shown before the password is entered. It is a single self-contained document
 * (no scripts, styles or fonts are fetched), so nothing from the real site is served until
 * the Worker has seen a valid session cookie.
 *
 * EDIT the three strings below to change what she sees.
 */
const COPY = {
  title: 'Just for you.',
  lead: 'This little universe opens with a secret.',
  hint: 'Hint: the day it all began, as DDMMYYYY.',
}

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)

function page(nonce: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#1e0b15">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<title>Our Little Universe</title>
<style nonce="${nonce}">
  :root { color-scheme: dark; --night: #1e0b15; --cream: #f6ebdd; --star: #f3e3c8; }
  * { box-sizing: border-box; }
  html, body { min-height: 100%; margin: 0; }
  body {
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: max(1.5rem, env(safe-area-inset-top)) 1.5rem max(1.5rem, env(safe-area-inset-bottom));
    color: var(--cream);
    background:
      radial-gradient(1.1px 1.1px at 8% 14%, rgb(243 227 200 / .95), transparent),
      radial-gradient(1px 1px at 22% 62%, rgb(243 227 200 / .7), transparent),
      radial-gradient(1.4px 1.4px at 37% 28%, rgb(243 227 200 / .9), transparent),
      radial-gradient(1px 1px at 66% 9%, rgb(243 227 200 / .85), transparent),
      radial-gradient(1.3px 1.3px at 91% 73%, rgb(243 227 200 / .9), transparent),
      radial-gradient(1px 1px at 51% 84%, rgb(243 227 200 / .6), transparent) 0 0 / 331px 331px,
      radial-gradient(70% 45% at 50% 18%, rgb(125 45 73 / .42), transparent 70%),
      var(--night);
    font-family: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;
    -webkit-font-smoothing: antialiased;
    transition: opacity .45s ease;
  }
  body.opening { opacity: 0; }
  main { width: min(100%, 21rem); text-align: center; }
  .star { color: var(--star); animation: breathe 3.8s ease-in-out infinite; }
  h1 { margin: 1.25rem 0 .9rem; font-weight: 300; font-size: clamp(2.7rem, 14vw, 3.5rem); line-height: .98; letter-spacing: -.022em; }
  .lead { margin: 0; font-size: 1.25rem; font-style: italic; line-height: 1.35; opacity: .88; }
  form { margin-top: 2.25rem; display: grid; gap: .75rem; }
  input {
    width: 100%; min-height: 3.4rem; padding: .9rem 1.2rem;
    font: inherit; font-size: 1.125rem; letter-spacing: .08em; text-align: center;
    color: var(--cream); background: rgb(255 255 255 / .06);
    border: 1px solid rgb(243 227 200 / .32); border-radius: 999px;
  }
  input::placeholder { color: rgb(246 235 221 / .55); letter-spacing: 0; }
  input:focus-visible, button:focus-visible { outline: 2px solid var(--star); outline-offset: 3px; }
  button {
    min-height: 3.4rem; border: 0; border-radius: 999px; cursor: pointer;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 1.0625rem; font-weight: 600;
    color: var(--night); background: var(--star);
    box-shadow: 0 0 40px -8px rgb(243 227 200 / .4);
  }
  button:disabled { opacity: .6; cursor: default; }
  button.link { min-height: 2.75rem; background: none; box-shadow: none; color: var(--cream); opacity: .75; font-size: .9375rem; font-weight: 500; justify-self: center; padding: 0 1rem; }
  .error { min-height: 1.5rem; margin: 0; font: .9375rem/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; color: #f4bcc4; }
  .hint { margin: .25rem 0 0; font: .875rem/1.4 system-ui, -apple-system, "Segoe UI", sans-serif; opacity: .7; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
  .shake { animation: shake .4s; }
  @keyframes shake { 0%,100% { transform: none; } 20% { transform: translateX(-8px); } 40% { transform: translateX(8px); } 60% { transform: translateX(-5px); } 80% { transform: translateX(5px); } }
  @keyframes breathe { 0%,100% { transform: scale(1); opacity: .85; } 50% { transform: scale(1.08); opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
</style>
</head>
<body>
<main>
  <svg class="star" viewBox="0 0 24 24" width="44" height="44" aria-hidden="true"><path fill="currentColor" d="M12 1.5c.6 5.6 4.9 9.9 10.5 10.5-5.6.6-9.9 4.9-10.5 10.5C11.4 16.9 7.1 12.6 1.5 12 7.1 11.4 11.4 7.1 12 1.5z"/></svg>
  <h1>${escapeHtml(COPY.title)}</h1>
  <p class="lead">${escapeHtml(COPY.lead)}</p>
  <form id="f" novalidate>
    <label class="sr" for="p">Our secret</label>
    <input id="p" name="p" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Our secret" enterkeyhint="go" required>
    <p class="error" id="e" role="alert"></p>
    <button type="submit" id="b">Open</button>
    <button type="button" class="link" id="t" aria-pressed="false">Show what I typed</button>
    <p class="hint">${escapeHtml(COPY.hint)}</p>
  </form>
</main>
<script nonce="${nonce}">
  const form = document.getElementById('f'), input = document.getElementById('p'), error = document.getElementById('e'),
        submit = document.getElementById('b'), toggle = document.getElementById('t');
  toggle.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.textContent = show ? 'Hide what I typed' : 'Show what I typed';
    toggle.setAttribute('aria-pressed', String(show));
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!input.value.trim()) { error.textContent = 'Type our secret first.'; input.focus(); return; }
    submit.disabled = true; submit.textContent = 'Opening…'; error.textContent = '';
    try {
      const response = await fetch('/__unlock', {
        method: 'POST', credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ password: input.value }),
      });
      if (response.ok) { document.body.classList.add('opening'); setTimeout(() => location.reload(), 450); return; }
      error.textContent = response.status === 401 ? 'That’s not it. Try again.' : 'Something went wrong. Try again in a moment.';
    } catch { error.textContent = 'No connection. Try again.'; }
    submit.disabled = false; submit.textContent = 'Open';
    form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake'); input.select();
  });
</script>
</body>
</html>`
}

export function lockPage(): Response {
  const nonce = crypto.randomUUID().replace(/-/g, '')
  return new Response(page(nonce), {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; img-src 'self'; manifest-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
    },
  })
}
