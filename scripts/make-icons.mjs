// One-off: renders the favicon into the PNG icons used by the manifest and "Add to Home Screen".
// Run with:  node scripts/make-icons.mjs
import { mkdir, readFile } from 'node:fs/promises'
import sharp from 'sharp'

// Home-screen icons must be full-bleed squares; the phone rounds the corners itself.
const svg = (await readFile('public/favicon.svg', 'utf8')).replace('rx="15"', 'rx="0"')

await mkdir('public/icons', { recursive: true })
for (const [name, size] of [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  await sharp(Buffer.from(svg), { density: 512 }).resize(size, size).png().toFile(`public/icons/${name}`)
  console.log(`public/icons/${name}`)
}
