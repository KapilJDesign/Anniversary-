import { useMemo, useState } from 'react'
import { Photo } from '@/components/Photo'
import { library } from '@/content/library'
import { formatDate } from '@/lib/format'

/**
 * Development only (open #/library on the dev server). Shows every photo imported by
 * `npm run photos:library`; tap one to copy its id for use in the content files.
 * Type in the box to filter by folder name, date or id.
 */
export default function LibraryPicker() {
  const [copied, setCopied] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return library
    return library.filter((p) => `${p.folder ?? ''} ${p.date ?? 'undated'} ${p.id}`.toLowerCase().includes(needle))
  }, [query])

  const copy = async (id: string) => {
    try {
      await navigator.clipboard.writeText(`photo('${id}')`)
    } catch {
      // Clipboard needs a secure page; the id is shown below either way.
    }
    setCopied(id)
  }

  return (
    <main data-mood="paper" className="min-h-dvh bg-surface p-4 pb-24 text-fg">
      <h1 className="font-serif text-3xl">Photo library</h1>
      <p className="mt-2 max-w-prose text-sm text-fg-soft">
        {shown.length === library.length ? `${library.length} photos.` : `${shown.length} of ${library.length} photos.`} Tap one to
        copy <code>photo(&apos;…&apos;)</code>, then paste it into a file in <code>src/content/</code>. This page only exists on the
        dev server.
      </p>
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Filter by folder, date or id"
        aria-label="Filter photos by folder, date or id"
        className="mt-4 h-11 w-full max-w-md rounded-xl border border-line bg-sheet px-4 text-base text-ink"
      />

      <ul className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
        {shown.map((p) => (
          <li key={p.id}>
            <button type="button" onClick={() => copy(p.id)} className="relative block w-full overflow-hidden rounded-lg">
              <Photo src={p.src} alt={p.date ? `Photo from ${formatDate(p.date)}` : 'Undated photo'} quiet sizes="160px" className="aspect-square w-full" />
              <span className="absolute inset-x-0 bottom-0 bg-night/65 px-1.5 py-0.5 text-start text-[10px] leading-tight text-cream">
                {p.date ?? 'undated'} · {p.id.slice(-6)}
                {p.folder && <span className="block truncate">{p.folder}</span>}
              </span>
            </button>
          </li>
        ))}
      </ul>

      {copied && (
        <p role="status" className="fixed inset-x-4 bottom-4 rounded-xl bg-night px-4 py-3 text-sm text-cream shadow-lift">
          Copied <code>photo(&apos;{copied}&apos;)</code>
        </p>
      )}
    </main>
  )
}
