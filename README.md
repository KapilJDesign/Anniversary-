# Our Little Universe

A private, phone-first anniversary experience: eight chapters, eleven small games built from your own photos and stories, and a letter at the end. *Our little world* (with four of the games) is hidden for now, so she currently sees seven chapters and seven games. It is a React + TypeScript site that you edit by changing a few content files, and a small Cloudflare Worker that keeps everything behind a password.

**What is real and what is sample.** The 126 photos in `Photos/` have been imported (resized, GPS removed) and are used for the timeline, the photo wall, the map and the photo games. Their dates, cities and landmarks are real, so those answers are true. The final letter, the "Things I don't say enough" cards and the "open when…" letters are your own words, tidied up from what you dictated. The rest of the *words* are placeholders written to show the tone and structure, so replace them with yours. The ones she can still see: the photo-wall captions and stories, the timeline and trip stories, the bucket list on the adventures page, the reveal lines and end-of-game messages in the games, and the "open when you need a reminder" letter. The habit quizzes, inside jokes and "two truths" are in the hidden chapter. The small "Sample content" tag is switched off (`sampleMode: false` in `src/config/site.ts`); set it to `true` to see it again while you edit.

Please check these assumptions I made: the anniversary is **10 December 2017** (`anniversaryDate` in `site.ts`, which makes the last page say "Happy 9th anniversary"), and the lock-page hint says "DDMMYYYY". In *Quick, where?* I named a few places from the photos (Venice, Rajasthan, Himachal, the cathedral in Mysore). Please check them in `src/content/quickPlaces.ts`.

## The experience

| Chapter | What she does |
| --- | --- |
| The invitation | A print slowly develops into your photo, and she taps *Let's begin*. Music is optional and never starts by itself. |
| Once upon a time | Scrolls through your relationship, oldest first, with a thread that draws itself. |
| Remember this? | A wall of polaroids. She taps one, tries to remember, then reveals your story. |
| How well do you remember us? | Where were we? · Who remembers this better? · Zoom into the memory · Guess the year · Put us in order, plus two bonus games: Piece it together (a photo torn into pieces) and Quick, where? (name the place before the bar runs out) |
| Our little world (hidden for now) | The Comfort of Us · How well do you know me? · Two truths and a lie · Finish my sentence, plus inside jokes and a notebook page that fills in as she plays. |
| The adventures we've had | A map with pins, postcards for each trip, and a bucket list where she hearts what she wants to do first. |
| Things I don't say enough | Reasons I love you (a deck of cards) and "open when…" letters. |
| To be continued… | Locked until the required games are finished. Then: your most meaningful photo, your letter, and a closing constellation. |

Her progress is saved on her phone (localStorage), so she can close the page and come back. Nothing is sent anywhere.

## Run it

```bash
npm install
npm run dev
```

The terminal prints a **Network** address (for example `http://192.168.1.28:5173`). Open it on your phone while it is on the same Wi-Fi to see exactly what she will see.

Handy while you work:

- `…/?preview` unlocks every chapter, including the last one.
- `…/?reset` clears saved progress on that device.
- Open the browser console: a **Content check** lists mistakes (a typo in an answer, a missing trip) as you edit.

## Make it yours

### 1. Settings: `src/config/site.ts`

Your name, her name (optional), the anniversary date, the opening photo, the final photo, the music path, and which games must be finished before the last chapter opens (`finaleRequires`).

### 2. Words and questions: `src/content/`

| File | Controls |
| --- | --- |
| `timeline.ts` | Chapter 2, and the events used by *Put us in order* |
| `memories.ts` | The photo wall in chapter 3 (`who: "us" \| "her" \| "him"` powers the filters, which only appear when they narrow the wall) |
| `trips.ts` | Trips, the map pins (latitude and longitude) and the answers for *Where were we?* |
| `photoQuestions.ts` | The photo games: *Where were we?*, *Who remembers this better?*, *Zoom*, *Guess the year* |
| `puzzles.ts` | *Piece it together*: one photo per round and how many pieces (`grid: [columns, rows]`) |
| `quickPlaces.ts` | *Quick, where?*: the places, and a photo for each round |
| `questions.ts` | The habit and personality games, and the kind messages shown at the end of every game |
| `world.ts` | Inside jokes and the bucket list |
| `letters.ts` | The "Things I don't say enough" cards, the "open when…" letters (a blank line starts a new paragraph) and the final letter |
| `library.ts` | Generated list of every imported photo. Do not edit by hand. |

Photos are referenced with a short helper: `photo('2018-12-02-e5cb5b')` means `/photos/library/2018-12-02-e5cb5b.jpg`.

To add a question, copy a block and edit it. For example, a new comfort question:

```ts
{
  id: 'comfort-rainy-day',
  label: 'Rainy day',
  prompt: 'What do we do when it rains all weekend?',
  options: ['Cook something slow', 'Rewatch a series', 'Board games', 'Sleep'],
  answer: 'Rewatch a series',   // must match one option exactly
  reveal: 'Always. We have never once gone out.',
},
```

Options are shuffled for her automatically (the same way every time), so the right answer does not have to be first. The **Content check** in the browser console tells you if `answer` is not one of the `options`.

To add a round to *Piece it together*, add a block to `puzzles.ts` with a photo and a `grid`. More pieces is harder, so keep the easy rounds first. Match the grid to the photo's shape: a tall photo wants more rows than columns (`[3, 4]`), a wide one the other way round (`[4, 3]`).

To add a photo to *Quick, where?*, add a block to `quickRounds` in `quickPlaces.ts` with a `placeId` from the list above it. A new place goes into `quickPlaces` first, with its latitude and longitude for the map at the end. The three wrong options come from the other places automatically. She can switch the timer off in the game for a calmer pace.

### 3. Photos

Two ways to bring photos in. Both resize them to 1600 px (and a 640 px copy for small tiles), fix the orientation, strip hidden data such as GPS location, and convert iPhone HEIC and camera RAW files on macOS.

**A. One big folder (what is set up now).** Your originals are in `Photos/`. Folders inside it, at any depth, are fine (a folder per trip or per year works well). After adding more, run:

```bash
npm run photos:library
```

Each photo is renamed by the day it was taken (`2018-12-02-e5cb5b.jpg`; photos with no trustworthy date are `undated-…`), saved in `public/photos/library/`, and listed in `src/content/library.ts`. Run `npm run dev` and open `http://localhost:5173/#/library` to see every photo as a grid; tap one to copy `photo('…')` for pasting into a content file. The folder each photo came from is shown on it, and the box at the top filters by folder, date or id.

Running it again is quick: photos that are already done are skipped. `photo-ids.json` remembers which id belongs to which photo (by its contents), so renaming a photo or moving it into another folder never changes its id and never breaks a story that uses it. Keep that file (it is committed with the project). A photo copied into several folders is used once, and two different photos that share a file name (`IMG_0001.jpg` in two folders) each get their own id. If one photo cannot be converted, the rest are still imported and the command lists the ones it skipped.

**B. Sorted folders.** Put originals in `photos-source/<folder>/` (for example `photos-source/travel/goa.heic`) and run `npm run photos`. They land in `public/photos/<folder>/goa.jpg`, which you reference as `"/photos/travel/goa.jpg"`.

If a path has no file yet, the site shows a soft placeholder instead of a broken image, so you can fill photos in gradually. `Photos/` and `photos-source/` are not committed or deployed. Only the optimised copies are, and `npm run build` leaves out any photo that no content file uses, so a big library does not make the site heavy (or put photos online that you never chose). To deploy every photo anyway, run `KEEP_ALL_PHOTOS=1 npm run build`.

The games read best when each photo has something recognisable in it. In `photoQuestions.ts`, `focus` is where to aim the zoom, as a percentage of the photo from its top-left (`{ x: 49, y: 14 }` is the top of the Eiffel Tower), and `zoom` is how far in to start. The zoom never slides past the edge of the picture.

### 4. Music (optional)

Put the song at `public/media/music/our-song.mp3`. A music button appears on its own once the file exists. It plays only when she taps it, fades in, and repeats until she pauses it. Trim any silence at the end of the file first, or the loop pauses there. The current song has its 3.5 seconds of silent tail cut off for that reason.

`public/media/music/` is in `.gitignore` on purpose. The repository and the GitHub Pages preview are public, and a commercial recording must not be published there. `npm run deploy` builds on this computer and uploads the song to the password-protected Cloudflare site, so she hears it there. The Pages preview has no music button. To add music to Pages as well, commit a track you have the rights to and remove that line from `.gitignore`.

iPhone Safari will not play audio that does not answer byte-range requests. The Worker handles that for everything under `/media/`.

### 5. Hide or show a chapter

*Our little world* is hidden right now. To hide or show a chapter, add or remove `hidden: true` on it in `src/config/chapters.ts`. A hidden chapter leaves the menu and the progress line, and its games are left out too. If any of those games are listed in `finaleRequires` (`src/config/site.ts`), remove them there as well, or the last page can never open. The browser console warns you if you forget.

To bring *Our little world* back: delete `hidden: true` from it, and add `'know-me'` and `'comfort-of-us'` back to `finaleRequires`.

## Put it online (Cloudflare)

The Worker in `worker/` checks the password on the server and sets a signed, expiring cookie. Until that cookie exists it serves only a small lock page: no scripts, photos, stories or fonts are sent. This is a real server-side check, not a hidden screen.

1. Make a private repository and push (see below), or just deploy from this folder.
2. Sign in once: `npx wrangler login`
3. Choose the password (matching ignores capital letters and spaces at the ends, so phone auto-capitalisation never locks her out):

   ```bash
   npx wrangler secret put SITE_PASSWORD
   ```

4. Deploy: `npm run deploy`. Wrangler prints the address, for example `https://our-little-universe.<your-subdomain>.workers.dev`.

To try the gate locally first, copy `.dev.vars.example` to `.dev.vars`, set a password, and run `npm run worker:dev`.

Notes:

- The hint on the lock page (for example "the day it all began, as DDMMYYYY") and its wording live at the top of `worker/lock-page.ts`.
- A wrong guess waits about 0.7 seconds before answering. For stronger protection against guessing, add a Cloudflare rate-limiting rule for the path `/__unlock` in the dashboard (Security → WAF).
- Changing the password signs everyone out. Visiting `/__lock` signs out the current browser.
- Pick a password you do not use anywhere else: the session cookie is signed with a key derived from it, so anyone who somehow got a copy of the cookie could try guessing the password offline.
- If `SITE_PASSWORD` is missing, the Worker refuses to serve anything instead of leaving the site open.
- Responses are marked `noindex`, `robots.txt` disallows everything, and the page is not framed or cached by shared caches.
- When you send her the link, ask her to open it in Safari or Chrome (not inside WhatsApp's browser) so her saved progress stays in one place. "Add to Home Screen" works too.

### Private GitHub repository

```bash
git init
git add -A
git commit -m "Our Little Universe"
gh repo create our-little-universe --private --source . --push
```

`.gitignore` keeps `.dev.vars`, your original `Photos/` and `photos-source/` folders, and build output out of the repository. The optimised photos in `public/photos/` and the screenshot history in `2_version_History/` (about 18 MB, no file over 3 MB) are committed.

## GitHub Pages (a public preview)

Live at **https://kapiljdesign.github.io/Anniversary-/**

`.github/workflows/deploy-pages.yml` builds the site and publishes it to GitHub Pages every time you push to `main`. The Pages build sets `VITE_BASE=./` (a relative base), so the site works from `https://<user>.github.io/<repo>/`. The build also leaves out photos that no page uses.

**There is no password on GitHub Pages.** It is static hosting, so anyone with the link can open the whole experience, and while the repository is public they can also read its photos and the letter. The page asks search engines not to index it, which is a request, not a lock. Use Pages to preview and to share with people you trust. For the real surprise, deploy the password-protected version to Cloudflare (above).

One-time setup, as the repository owner: Settings → Pages → Build and deployment → Source: **GitHub Actions** (or `gh api -X POST repos/<user>/<repo>/pages -f build_type=workflow`). The address appears on the workflow run and in Settings → Pages. Pages from a *private* repository needs a paid GitHub plan, and the site is still public.

## Project map

```
src/
  config/        site.ts (settings) and chapters.ts (the eight chapters)
  content/       every word, photo path and question you edit
  chapters/      one screen per chapter
  games/         one file per game, plus registry.ts
  components/    reusable pieces (Photo, Polaroid, QuizPlayer, PinMap, Envelope…)
  hooks/         routing, saved progress, music
  lib/           small helpers (dates, shuffling, map projection)
worker/          password gate, byte-range support, lock page
scripts/         photo importer, icon generator, and the build step that leaves out unused photos
public/          photos/, media/, icons/
```

Most multiple-choice games share one engine, `src/components/QuizPlayer.tsx`. A new game of that kind is a small file that turns a list of questions into `QuizItem`s and registers itself in `src/games/registry.ts`. *Piece it together* (`PiecePuzzle.tsx` and `components/PuzzleBoard.tsx`) and *Quick, where?* (`QuickWhere.tsx`) have their own screens because one is drag-and-swap and the other is timed.

## Design

Paper by day, sky by night. Ivory scrapbook pages carry the memories; a wine-dark sky frames the opening, the quiet chapter of letters, and the finale. Progress is drawn as a constellation, so scores are stars rather than hearts. Colours, fonts and shadows are tokens in `src/index.css`; fonts are self-hosted (Newsreader, Figtree, Reenie Beanie), so nothing is requested from Google. The site respects reduced-motion settings, uses 44 px minimum touch targets, and is keyboard and screen-reader friendly.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server (also reachable from your phone) |
| `npm run build` | Type-check and build to `dist/` (photos that no content file uses are left out) |
| `npm run lint` | Lint with oxlint |
| `npm run photos` | Optimise photos from `photos-source/` into `public/photos/` (keeps your folders) |
| `npm run photos:library` | Import everything in `Photos/` into `public/photos/library/` and regenerate `src/content/library.ts` |
| `npm run worker:dev` | Build, then run the real Worker (with the password gate) locally |
| `npm run deploy` | Build and deploy to Cloudflare |
