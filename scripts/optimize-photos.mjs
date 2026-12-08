// Prepares your photos for the site: right way up, light enough for a phone, and stripped of hidden
// data (camera model, GPS location). Two sizes are made for every photo: a 640 px one for small
// tiles and a 1600 px one for full views, and the page picks whichever it needs.
//
//   npm run photos            keeps your folder structure:
//                               photos-source/travel/goa.heic  ->  public/photos/travel/goa.jpg
//   npm run photos:library    for one big folder of photos (e.g. Photos/): renames them by date into
//                               public/photos/library/ and writes src/content/library.ts, so every
//                               photo has a stable id and can be picked in the app (#/library in dev).
//
// Options:  --src <folder>   --max 1600   --quality 78   --force (redo everything)
//           --out <folder> --manifest <file>   (send the files and library.ts somewhere else, to try things out)
//
// Folders of any depth are fine (an album per trip, a folder per year…). In library mode:
//  - every photo keeps the same id for good. photo-ids.json remembers which id belongs to which photo
//    (by its contents), so renaming a file or moving it to another folder never breaks a story that uses it;
//  - the folder a photo came from is kept as a hint (see #/library);
//  - copies of one photo in several folders are used once;
//  - two different photos that share a file name each get their own id.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import sharp from 'sharp'

const args = process.argv.slice(2)
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback
}
const LIBRARY = args.includes('--library')
const MAX = Number(option('max', 1600))
const SMALL = 640
const QUALITY = Number(option('quality', 78))
const FORCE = args.includes('--force')
// Library mode reads the big folder (Photos/); the sorted-folders mode reads photos-source/.
const SOURCES = LIBRARY ? ['Photos', 'photos-source'] : ['photos-source', 'Photos']
const SOURCE = option('src', SOURCES.find((d) => existsSync(d)) ?? SOURCES[0])
const OUTPUT = option('out', LIBRARY ? 'public/photos/library' : 'public/photos')
const MANIFEST = option('manifest', 'src/content/library.ts')
const REGISTRY = option('registry', 'photo-ids.json')

const fail = (message) => {
  console.error(message)
  process.exit(1)
}
const inside = (child, parent) => {
  const path = relative(resolve(parent), resolve(child))
  return path === '' || (!path.startsWith('..') && !isAbsolute(path))
}
if (LIBRARY && args.includes('--out') && !args.includes('--manifest')) {
  fail('--out needs --manifest too, so a trial run never overwrites src/content/library.ts.')
}
if (inside(OUTPUT, SOURCE) || inside(SOURCE, OUTPUT)) {
  fail(`The photos folder (${SOURCE}) and the output folder (${OUTPUT}) must be separate, or originals could be overwritten.`)
}

const READABLE = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff', '.heic', '.heif', '.nef', '.dng', '.cr2', '.arw'])
// These are converted with the macOS `sips` tool first (it understands iPhone HEIC and camera RAW).
const NEEDS_SIPS = new Set(['.heic', '.heif', '.nef', '.dng', '.cr2', '.arw'])

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(full)
    else if (!entry.name.startsWith('.')) yield full
  }
}

/** Inside a Photos library package only the originals are real photos; the rest are thumbnails. */
function isLibraryNoise(rel) {
  const parts = rel.split(sep)
  const pkg = parts.findIndex((part) => part.toLowerCase().endsWith('.photoslibrary'))
  if (pkg < 0) return false
  return !['originals', 'masters'].includes((parts[pkg + 1] ?? '').toLowerCase())
}

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`

async function readable(file) {
  if (!NEEDS_SIPS.has(extname(file).toLowerCase())) return { path: file, cleanup: null }
  if (process.platform !== 'darwin') {
    throw new Error('HEIC and RAW files need macOS. Export them as JPEG from your photo app and try again.')
  }
  const temp = join(tmpdir(), `oul-${process.pid}-${Math.random().toString(36).slice(2)}-${basename(file)}.jpg`)
  execFileSync('sips', ['-s', 'format', 'jpeg', file, '--out', temp], { stdio: 'ignore' })
  return { path: temp, cleanup: () => rm(temp, { force: true }) }
}

/** The day a photo was taken, from the file's own metadata. Files exported or copied today have no real date. */
function takenOn(file) {
  if (process.platform !== 'darwin') return null
  try {
    const raw = execFileSync('mdls', ['-raw', '-name', 'kMDItemContentCreationDate', file], { encoding: 'utf8' }).trim()
    const match = /^(\d{4}-\d{2}-\d{2})/.exec(raw)
    if (!match) return null
    const age = Date.now() - new Date(`${match[1]}T12:00:00Z`).getTime()
    return age < 3 * 24 * 3600 * 1000 ? null : match[1]
  } catch {
    return null
  }
}

if (!existsSync(SOURCE)) {
  await mkdir(SOURCE, { recursive: true })
  console.log(`Created ${SOURCE}/ — put your original photos there (in folders like travel, dating, wedding…), then run this again.`)
  process.exit(0)
}

const files = []
for await (const file of walk(SOURCE)) {
  if (READABLE.has(extname(file).toLowerCase()) && !isLibraryNoise(relative(SOURCE, file))) files.push(file)
}
// Photos nearest the top of the folder come first.
const depth = (file) => relative(SOURCE, file).split(sep).length
files.sort((a, b) => depth(a) - depth(b) || a.localeCompare(b))

const short = (text) => createHash('sha1').update(text).digest('hex').slice(0, 6)
const slash = (path) => path.split(sep).join('/')
/** A photo's identity is its contents, so it is still the same photo after being renamed or moved. */
const fingerprint = async (file) => createHash('sha1').update(await readFile(file)).digest('hex')

// Decide every photo's output name up front, so nothing can overwrite anything else.
const jobs = []
const duplicates = []
let known = {}
const registry = {}

if (!LIBRARY) {
  // Sorted-folders mode keeps your structure. No two photos (or their small copies) may share an output name.
  const reserved = new Set()
  for (const file of files) {
    const rel = relative(SOURCE, file)
    const target = join(OUTPUT, rel.replace(/\.[^.]+$/, '.jpg'))
    const keys = [target, target.replace(/\.jpg$/, `-${SMALL}.jpg`)].map((name) => name.toLowerCase())
    if (keys.some((key) => reserved.has(key))) {
      console.warn(`Skipped ${rel}: another photo already uses the name ${basename(target)} (or its -${SMALL} copy). Rename one of them.`)
      continue
    }
    keys.forEach((key) => reserved.add(key))
    jobs.push({ file, rel, target })
  }
} else {
  // id -> fingerprint, as remembered from earlier imports.
  known = existsSync(REGISTRY) ? JSON.parse(await readFile(REGISTRY, 'utf8')) : {}
  const idOf = new Map(Object.entries(known).map(([id, print]) => [print, id]))
  const taken = new Set(Object.keys(known))
  // Ids handed out before photo-ids.json existed are adopted as they are, never invented again.
  const earlier = new Set(
    existsSync(MANIFEST) ? [...(await readFile(MANIFEST, 'utf8')).matchAll(/id: '([^']+)'/g)].map((match) => match[1]) : [],
  )

  // The same picture in several folders counts once; the copy nearest the top of the folder represents it.
  const byPrint = new Map()
  for (const file of files) {
    const print = await fingerprint(file)
    byPrint.set(print, [...(byPrint.get(print) ?? []), file])
  }

  for (const [print, group] of byPrint) {
    const file = group[0]
    const rel = relative(SOURCE, file)
    for (const copy of group.slice(1)) duplicates.push({ rel: relative(SOURCE, copy), of: rel })

    let id = idOf.get(print)
    if (!id) {
      const date = takenOn(file)
      const day = date ?? 'undated'
      const name = short(basename(file))
      const candidates = [...new Set([`${day}-${name}`, `undated-${name}`])]
      id = candidates.find((candidate) => earlier.has(candidate) && !taken.has(candidate)) ?? candidates[0]
      // Two different photos can share a file name (IMG_0001.JPG in two folders): the newer one is named from its path.
      for (let n = 0; taken.has(id); n += 1) id = `${day}-${short(n === 0 ? rel : `${rel}#${n}`)}`
      taken.add(id)
      idOf.set(print, id)
    }
    registry[id] = print
    jobs.push({
      file,
      rel,
      target: join(OUTPUT, `${id}.jpg`),
      date: /^(\d{4}-\d{2}-\d{2})-/.exec(id)?.[1],
      folder: dirname(rel) === '.' ? undefined : slash(dirname(rel)),
    })
  }
}

if (jobs.length === 0) {
  console.log(files.length === 0 ? `No photos found in ${SOURCE}/.` : 'Nothing could be imported.')
  process.exit(0)
}

const entries = []
const failed = []
let done = 0
let skipped = 0
let before = 0
let after = 0

async function convert({ file, rel, target, date, folder }) {
  const small = target.replace(/\.jpg$/, `-${SMALL}.jpg`)

  const fresh =
    !FORCE && existsSync(target) && existsSync(small) && (await stat(file)).mtimeMs < (await stat(target)).mtimeMs
  if (fresh) skipped += 1

  let input
  try {
    if (!fresh) {
      await mkdir(dirname(target), { recursive: true })
      input = await readable(file)
      // Orient once, then make both sizes from the same upright image.
      const upright = await sharp(input.path).rotate().toBuffer()
      await sharp(upright)
        .resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: QUALITY, mozjpeg: true })
        .toFile(target)
      await sharp(upright)
        .resize({ width: SMALL, height: SMALL, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 72, mozjpeg: true })
        .toFile(small)
      const original = (await stat(file)).size
      const optimised = (await stat(target)).size
      before += original
      after += optimised
      done += 1
      console.log(`${rel}  ${kb(original)} → ${kb(optimised)}`)
    }
    if (LIBRARY) {
      const meta = await sharp(target).metadata()
      entries.push({
        id: basename(target, '.jpg'),
        src: `/photos/library/${basename(target)}`,
        date,
        folder,
        ratio: Math.round(((meta.width ?? 1) / (meta.height ?? 1)) * 1000) / 1000,
      })
    }
  } catch (error) {
    failed.push(rel)
    console.warn(`Skipped ${rel}: ${error.message}`)
  } finally {
    await input?.cleanup?.()
  }
}

// A few photos at a time keeps the machine responsive while still being quick.
const queue = [...jobs]
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) await convert(job)
  }),
)

if (LIBRARY) {
  const text = (value) => `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
  entries.sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999') || a.id.localeCompare(b.id))
  const body = entries
    .map(
      (e) =>
        `  { id: ${text(e.id)}, src: ${text(e.src)}, ${e.date ? `date: ${text(e.date)}, ` : ''}${e.folder ? `folder: ${text(e.folder)}, ` : ''}ratio: ${e.ratio} },`,
    )
    .join('\n')
  await writeFile(
    MANIFEST,
    `// AUTO-GENERATED by \`npm run photos:library\`. Re-run it after adding photos; do not edit by hand.
// Oldest first. Photos without a trustworthy date come last. Use #/library in the dev server to see them all.

export interface LibraryPhoto {
  id: string
  /** Path to use in the content files. */
  src: string
  /** The day it was taken (YYYY-MM-DD), when known. */
  date?: string
  /** The folder it came from inside your photos folder, e.g. "Goa 2019". Handy for finding the right place. */
  folder?: string
  /** Width divided by height. */
  ratio: number
}

export const library: LibraryPhoto[] = [
${body}
]
`,
  )
  console.log(`\nWrote ${MANIFEST} (${entries.length} photos).`)
  // Remember every id for good, including those of photos that are no longer in the folder.
  const remembered = Object.fromEntries(Object.entries({ ...known, ...registry }).sort(([a], [b]) => a.localeCompare(b)))
  await writeFile(REGISTRY, `${JSON.stringify(remembered, null, 2)}\n`)
  console.log(`Wrote ${REGISTRY} (${Object.keys(remembered).length} ids remembered).`)
  if (duplicates.length > 0) {
    console.log(`Skipped ${duplicates.length} copy(ies) of a photo that is already in another folder, e.g. ${duplicates[0].rel} = ${duplicates[0].of}.`)
  }
}

if (failed.length > 0) {
  console.warn(`\n${failed.length} photo(s) could not be converted and are not in the library:`)
  failed.forEach((rel) => console.warn(`  ${rel}`))
  process.exitCode = 1
}

console.log(
  files.length === 0
    ? `No photos found in ${SOURCE}/.`
    : `\nOptimised ${done} photo(s)${skipped ? `, ${skipped} already up to date` : ''}${done ? `. ${kb(before)} → ${kb(after)}` : ''}.`,
)
