// Keeps the deployed site lean and private: of everything in public/photos/library/, only the photos
// the site actually uses are copied into dist/. The full library stays on your machine (the dev
// server and the #/library picker still see all of it).
//
// A photo counts as "used" when its id appears in the built site, e.g. photo('2018-12-02-e5cb5b') in
// a content file. Set KEEP_ALL_PHOTOS=1 to deploy every photo anyway.
import { existsSync } from 'node:fs'
import { readdir, readFile, rm, stat } from 'node:fs/promises'
import { join } from 'node:path'

const DIST = 'dist'
const LIBRARY = join(DIST, 'photos', 'library')

if (process.env.KEEP_ALL_PHOTOS === '1') {
  console.log('KEEP_ALL_PHOTOS=1: every photo stays in dist/.')
  process.exit(0)
}
if (!existsSync(LIBRARY)) process.exit(0)

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(full)
    else yield full
  }
}

// A photo(…) call whose argument is not a plain string, such as photo(`2018-${n}`), cannot be traced
// in the built site. If there is one, nothing is removed. (The dev-only picker only mentions the call in text.)
const untraceable = []
for await (const file of walk('src')) {
  if (!/\.tsx?$/.test(file) || file.endsWith('LibraryPicker.tsx')) continue
  if (/\bphoto\(\s*[^'"\s)]/.test(await readFile(file, 'utf8'))) untraceable.push(file)
}
if (untraceable.length > 0) {
  console.warn(`Every photo is kept, because photo(…) is called with a computed id in: ${untraceable.join(', ')}`)
  process.exit(0)
}

// The site as text: scripts, styles and pages. Photos and fonts are not searched.
let site = ''
for await (const file of walk(DIST)) {
  if (/\.(js|css|html|json|webmanifest)$/.test(file)) site += await readFile(file, 'utf8')
}

const idOf = (name) => name.replace(/(-640)?\.jpg$/, '')
const names = (await readdir(LIBRARY)).filter((name) => name.endsWith('.jpg'))
const ids = new Set(names.map(idOf))
const used = new Set([...ids].filter((id) => site.includes(id)))

if (ids.size > 0 && used.size === 0) {
  console.warn('No photo from the library is used by the site, so none were removed. (Is that right?)')
  process.exit(0)
}

let saved = 0
for (const name of names) {
  if (used.has(idOf(name))) continue
  saved += (await stat(join(LIBRARY, name))).size
  await rm(join(LIBRARY, name))
}
const left = ids.size - used.size
console.log(`Photos deployed: ${used.size} used by the site${left ? `, ${left} left out (${(saved / 1048576).toFixed(1)} MB lighter)` : ''}.`)
