# Storyflow — Project Context

Working name: **Storyflow**. Sibling project to [Wordflow](../../wordflow) (same `SL Studio` folder) — easy
to rename later, nothing below depends on the name.

## Origin

Wordflow (a personal daily-Bible-reading app) fetches NLT English scripture text and has Claude
Haiku rewrite it into an easy, engaging story-style narration (Korean + English), because the
original found scripture hard to approach due to dense/unfamiliar language and terms. It worked —
reading the Bible actually clicked for the first time.

Storyflow applies the same idea to novels/sagas the original has always wanted to read but never
finished because the source text itself is what's in the way (density, length, archaic prose) —
not the story. Examples raised during scoping: Game of Thrones, Romance of the Three Kingdoms,
a Toyotomi Hideyoshi saga, Harry Potter, Dune, the Odyssey.

## IMPORTANT — legal scope, read before adding sharing/monetization

This app is **personal, single-user use only** until further notice:

- No distribution, no sharing with anyone else (not even Wordflow-style family/passphrase
  sharing), no monetization, no public deployment for others to use.
- Only process text from books the operator has legally acquired/owns, or genuine public-domain
  works.
- Reasoning: modern in-copyright novels (GoT, Harry Potter, Dune, etc.) have no licensed
  free-text API the way Wordflow's NLT API is licensed for Bible text — using an LLM to rewrite
  and serve their text is a derivative-work / redistribution concern once it goes beyond strictly
  personal use. Scoped to personal-only + owned-books-only, the risk is negligible (same category
  as running a TTS reader or translator over a book you own).
- **If this ever gets extended toward being a real product/business, that requires proper
  licensing first.** The operator said he'll explicitly flag it if he thinks there's a real
  business opportunity here — treat any future request to add subscriptions, multi-user accounts,
  or public distribution as a signal to raise the licensing question again before building it,
  not to proceed straight to building it.
- Public-domain source texts (see below) aren't restricted the same way — the app itself is still
  scoped personal-only for now regardless of which book is loaded.

## First build target: 삼국지 (Romance of the Three Kingdoms)

- Public domain — no book purchase needed, full text is freely available (Chinese/Korean/English
  editions all exist online) and needs to be sourced/ingested as the seed content.
- Chosen over 오디세이아 (shorter, also public domain, was the other finalist) because the
  operator explicitly found this one more appealing, despite being the much bigger undertaking —
  hundreds of characters, 100+ chapters worth of political intrigue and war, closer in tone to
  Game of Thrones than the Odyssey's episodic monster-of-the-week adventure structure.

### Other candidates discussed, for later books

**Free / public domain:**
- Closest in tone to 삼국지 (political intrigue + war + large cast): 초한지 (Chu-Han Contention),
  열국지 (Chinese Spring/Autumn & Warring States), 수호전 (Water Margin), 헤이케 이야기
  (平家物語, often called "Japan's Three Kingdoms"), 플루타르코스 영웅전, 갈리아 전쟁기
  (Caesar), 아이반호.
- Other classics considered: 몬테크리스토 백작, 레미제라블, 전쟁과 평화, 카라마조프가의
  형제들, 돈키호테, 서유기, 사기(史記), 아라비안 나이트, 오디세이아, 일리아드.

**Paid / in-copyright (operator would need to buy an ebook first):**
- 듄, 왕좌의 게임(얼음과 불의 노래), 반지의 제왕, 대망(도쿠가와 이에야스/도요토미 히데요시
  사가), 은하영웅전설, 미스트본/스톰라이트 아카이브(브랜든 샌더슨), 김용 무협(사조영웅전 등),
  해리포터.

## Architecture plan — mirrors Wordflow's content pipeline

See `../wordflow/src/lib/generateReading.ts` and `../wordflow/src/db/schema.ts` for the reference
implementation this is modeled on. Key pattern to reuse:

- Source text → Claude Haiku rewrite pass → stored per content-unit (Wordflow: per curriculum
  chapter; here: per book chapter/section) → a cursor per reader walks through content-units in
  order → daily/on-demand reveal + TTS.
- **Difference from Wordflow:** Wordflow's source text comes from a live, licensed API (NLT) fetched
  by reference at generation time. Storyflow has no equivalent API for arbitrary novel text — the
  full source text needs to be sourced/ingested once up front (public-domain text dump for 삼국지),
  then chunked into chapter-sized units for the same per-unit Claude rewrite step.
- Single-reader app — none of Wordflow's multi-profile/Google-OAuth/Stripe-billing/admin-panel
  complexity is needed here unless that scope changes later (see legal-scope note above).
- Advisory-lock-guarded generation, content-is-a-pure-function-of-the-chapter caching, and the
  prefetch-one-ahead pattern from Wordflow are all reusable ideas even for a single-user app if
  generation latency turns out to matter.

## UI/UX decisions (locked in 2026-07-24)

- **No "Today" tab.** Unlike Wordflow's Today + Reading split, Storyflow has a single flow:
  Library (book grid) → book detail (chapter grid + resume button) → chapter reading view. No
  daily-advancing cursor, no curriculum concept — a chapter is just read whenever the reader opens
  it.
- **Bookmark, not a daily cursor.** Each reader has one "last read chapter" pointer per book
  (`bookmarks` table), updated whenever a chapter page loads. This is a pure position marker, not
  Wordflow's auto-advancing Today cursor.
- **Theme:** explicitly NOT the oriental/삼국지-themed palette that would've been the obvious
  choice — operator said 삼국지 is just the first book and future books span other
  genres/settings, and the app should read as a generic modern book-reading app. Went with a
  neutral cream/warm-gray paper + deep indigo accent (see `src/app/globals.css`) instead of
  Wordflow's warm clay/parchment palette. CSS variable *names* were kept identical to Wordflow's
  (`--clay`, `--clay-deep`, `--clay-tint`, `--gold`, etc.) even though the hues changed, so
  TTS/nav components ported over verbatim needed zero edits.
- **Bilingual content, both "쉬운" style.** Every chapter gets a Korean AND English easy/engaging
  retelling (mirrors Wordflow's `bilingualField` pattern in `generateObject` calls) — not
  Korean-only.
- **Identity: name only, no OAuth/password.** `readers` table keyed by unique name, claimed via
  `POST /api/reader`; the client just remembers `{id, name}` in localStorage
  (`src/app/ReaderProvider.tsx`). This is deliberately the same lightweight scheme Wordflow used
  *before* Auth.js was added — the whole point is: type your name once, and progress follows you
  across devices (desktop + phone Safari) via the DB, without any password to manage. No
  Google login, no billing, no admin panel, no multi-profile complexity — confirmed against the
  legal-scope note above (personal single-user app).
- **Safari web app (PWA).** Installable to iOS home screen — `manifest.ts`, generative icon
  (`src/lib/appIcon.tsx`, four books on a shelf with a fifth leaning on them; 2026-12 — was an indigo book with gold sound waves), `apple-web-app` meta in
  `layout.tsx`, `standalone` display mode. Same pattern as Wordflow's PWA setup.
- **TTS/audio: ported near-verbatim from Wordflow** (`src/lib/speak.ts`,
  `src/app/PlaybackProvider.tsx`, `src/app/NowPlayingBar.tsx`) — chunked sentence-level playback,
  click-to-seek highlighting, Media Session integration for lock-screen controls, AI Gateway TTS
  route with Vercel Blob caching (`src/app/api/speak/route.ts`). This was an explicit ask: "오디오
  듣고 하는 모든 기술들은 다 wordflow 따라하면 되고... wordflow 랑 동일한 경험감을 가지면 좋겠어."
- **App UI chrome is English by default, Korean available in Settings** — a later ask in the same
  session ("ui는 영어로. 셋팅에 한영 선택 버튼 넣어주고"). This is a THIRD, independent language
  axis on top of the two already in play: (1) UI chrome (buttons/labels/nav — `src/lib/i18n.ts`,
  `src/app/UiLanguageProvider.tsx`, defaults `"en"`, toggle lives in `/settings`), (2) chapter
  story-text language (the ko/en toggle on the reading page itself, per-chapter, unrelated to UI
  chrome), (3) the content-*generation* language, which is always both (every chapter is generated
  bilingual regardless of any UI setting — see "Bilingual content" above). Don't conflate these
  three when touching language-related code.
- **Font-size setting, ported from Wordflow** (`src/lib/fontScale.ts`,
  `src/app/FontScaleProvider.tsx`) — same `--font-scale` CSS var mechanism, same 6-step scale,
  same inline `<head>` script in `layout.tsx` to apply it before first paint (avoids a flash of
  default-size text). Lives in `/settings` alongside the UI language toggle.

## Infrastructure (provisioned 2026-07-24)

- **Vercel project**: `sl-studio/storyflow`, linked (`.vercel/project.json`), same team as
  Wordflow and the operator's other apps. GitHub repo auto-connected for deploys.
- **Database**: Neon Postgres via the Vercel Marketplace integration (`neon-cordovan-branch`),
  `DATABASE_URL` (+ related `PG*`/`POSTGRES_*` vars) set across Production/Preview/Development in
  Vercel and pulled into `.env.local`. Migrations applied (`drizzle/0000_*.sql`,
  `drizzle/0001_*.sql` — the latter adds `books.descriptionEn`), and the `samgukji` placeholder
  book row is seeded. Verified end-to-end with a local `next dev` smoke test hitting
  `/api/books` and `/api/reader` against the real DB (see git/session history, not repeated here).
- **No AUTH_SECRET or auth-related env vars** — the generic Vercel bootstrap flow normally
  generates one, but this app has no auth (see "Identity: name only" above), so that step was
  deliberately skipped.

## Architecture as actually built (2026-07-24 scaffold)

- `src/db/schema.ts`: `readers` (name-only identity), `books` (generic — not 삼국지-specific;
  `totalChapters` nullable until ingestion), `chapters` (`sourceText` = raw ingested original,
  `story{Ko,En}`/`title{Ko,En}` = Claude-rewritten bilingual retelling, `generatedAt` null =
  not-yet-generated), `bookmarks` (one row per reader×book).
- `src/lib/generateChapter.ts`: `ensureChapterContent(chapterId)` — lazy-generates a chapter's
  bilingual retelling on first read and caches forever, advisory-lock-guarded per chapter. Direct
  port of Wordflow's generate-once-cache-forever pattern from `generateReading.ts`, simplified
  (no curriculum cursor, no season logic, no prefetch-ahead buffer — this app has no
  daily-advancing concept for those to serve).
- API routes: `GET /api/books` (library list + per-reader bookmark), `GET /api/books/[slug]`
  (book detail + chapter list), `GET /api/books/[slug]/chapters/[chapterNumber]` (lazy-generates
  and returns one chapter, plus prev/next flags), `POST /api/bookmarks` (upsert),
  `POST /api/reader` (claim/create identity by name).
- Cost estimate for generating a whole book (discussed 2026-07-24, using Haiku 4.5 pricing
  $1/$5 per MTok): 삼국지 has ~120 chapters vs. the Bible's ~1,189 chapter-complete curriculum
  Wordflow already generates cheaply — even with longer/bilingual per-chapter output, total
  one-time generation cost was estimated at low single-digit to ~$10, not a concern.

## Source text: 삼국지 원문 (ingested 2026-07-24)

Used the **Chinese original** (Luo Guanzhong's 三國志演義), not an English translation —
Project Gutenberg ebook #23950 (`gutenberg.org/ebooks/23950`), "Public domain in the USA." Picked
over the well-known Brewitt-Taylor English translation because that one is split across two
Gutenberg volumes and only volume 1 (chapters 1-60, ebook #77416) could be located; the Chinese
original is a single complete file covering all 120 chapters. Claude reads classical Chinese well
enough to ground the bilingual (Korean+English) rewrite directly from it — see
`src/lib/generateChapter.ts`'s system prompt, and the quality check below.

- Raw file: `data/samgukji-source.txt` (committed to the repo — small, public domain, and having
  it in-repo makes the ingestion step reproducible without re-downloading).
- Ingestion script: `src/db/ingestSamgukji.ts` (`npm run db:ingest-samgukji`) — splits on the
  text's own `第N回：<heading>` chapter markers (120 matches, chapter numerals aren't parsed, just
  counted in document order), inserts one `chapters` row per chapter with `sourceTitle` +
  `sourceText`, and sets `books.totalChapters = 120`. Idempotent: re-running skips chapters that
  already have a row (matched by `(bookId, chapterNumber)`), so it's safe to re-run after an
  unrelated schema change.
- **Already run against the real (Neon) DB** — all 120 chapters are ingested with
  `generatedAt: null` (i.e., raw source present, bilingual retelling not yet generated — that
  still happens lazily per-chapter on first read, per `ensureChapterContent`).

### Pipeline verified end-to-end with a real Claude call (2026-07-24)

Generated chapter 1 live via `GET /api/books/samgukji/chapters/1` against the deployed Neon DB.
Confirmed: (a) the advisory-lock-guarded lazy-generation path works and persists correctly —
`generatedAt` gets set and the content survives a re-fetch instantly from cache; (b) output
quality is good in both languages — faithful to the source plot (Yellow Turban Rebellion, the
Oath of the Peach Garden, Liu Bei/Guan Yu/Zhang Fei introduced), easy accessible prose, not a
summary. **First-generation latency for one chapter was ~30-60s** in local `next dev` (a
standalone script calling the same `generateObject` call directly took ~18s for a similar-sized
chapter — the gap is Next.js dev/Turbopack overhead, not a pipeline problem). Don't be alarmed by
a slow first response to an ungenerated chapter; that's expected and one-time per chapter.

Only chapter 1 has been generated so far (lazy — the other 119 generate on first read, exactly as
designed). Bulk-pregenerating all 120 was **not** done — that's a real per-run decision (time:
~30-60s × 119 sequentially, or faster in parallel; cost: see the Haiku pricing estimate above,
still low) that should be a deliberate choice, not something done silently in passing.

## Sentence-level resume position (added 2026-07-24, post-deploy)

Follow-up ask after the first production deploy: "북마크는 어떻게 해?" → chapter-level bookmarking
existed, but chapters run long and re-listening/re-reading from the top every time isn't
acceptable. Added in-chapter sentence position on top of the existing chapter-level bookmark:

- `bookmarks.chunkIndex` + `bookmarks.lang` (migration `0002`) — indexes into
  `splitIntoChunks(storyKo|storyEn)` for whichever language it was recorded in. Korean/English
  chunk counts differ (independent retellings, not aligned translations), so a chunkIndex is only
  meaningful paired with its own `lang` — never interpret one without the other.
- Written from two places on the chapter page: (a) live, whenever TTS or a sentence click moves
  `activeChunkIndex` while that chapter is the one playing; (b) implicitly preserved-or-reset by
  `POST /api/bookmarks` itself — see the reset-on-different-chapter / preserve-on-same-chapter
  logic in `src/app/api/bookmarks/route.ts`, verified with a manual request sequence during this
  session (open ch. 2 → set position → reopen ch. 2 without a position → position survives; open
  ch. 1 → position resets to null).
- Read back via `GET /api/books/[slug]/chapters/[chapterNumber]?readerId=` → `resume` field, only
  populated when the bookmark's `chapterNumber` matches the chapter being requested. The chapter
  page uses it to: default the language toggle to the language it was recorded in (not the
  device's last global choice), mark that sentence visually (🔖 + border, distinct from the
  live-playback highlight), scroll it into view on load, and use it as the default TTS start
  index when the reader taps 🔊 fresh instead of clicking a specific sentence.
- Deliberately does **not** cover silent scrolling/reading with zero TTS or sentence-click
  interaction — there's no scroll-position tracking, only chunk-index tracking tied to actual
  playback/click events. A reader who scrolls through a chapter without ever pressing play or
  clicking a sentence still won't get a resume marker. Flagged here rather than silently
  scoped out, in case that gap matters enough later to add scroll-based tracking too.

## Reading progress + pace projection (added 2026-07-24, second post-deploy follow-up)

Third follow-up after deploy: "몇퍼센트 읽었나... 이 추세면 몇일날 다 읽을 수 있는지도. wordflow에
있는 로직이야." — ported Wordflow's `projectedCompletionDate` trailing-pace idea
(`../wordflow/src/lib/progress.ts`) from discrete curriculum-item counts to this app's continuous
sentence-level position.

- `progressSnapshots` table (migration `0003`): one row per (reader, book, UTC calendar day),
  storing the **best** (max) whole-book progress % reached that day — see the schema comment for
  why max-per-day rather than latest-write-per-day (rereading an earlier chapter shouldn't dip the
  day's recorded high-water mark).
- `src/lib/progress.ts`: `computeChapterFraction` (position within the current chapter, via
  `splitIntoChunks` chunk counts — same function the resume-position feature already uses),
  `computeOverallProgressPct` (chapters fully before the current one + the current chapter's
  fraction, divided by `totalChapters` — smoother than a bare chapter-count ratio since it moves
  within a chapter, not just on chapter completion), `recordProgressSnapshot` (the upsert-max
  write), `projectCompletion` (14-day trailing window, same as Wordflow's `PACE_WINDOW_DAYS`;
  needs ≥2 distinct days of data with positive net progress or returns `null` — "not enough data
  yet", surfaced in the UI rather than a bogus date).
- Snapshot writing lives in `POST /api/bookmarks` (every bookmark write — chapter-level or
  sentence-level — is a "progress changed" event), not in a separate write path. Reading lives in
  new `GET /api/books/[slug]/progress`.
- UI: a progress card on the book detail page (`src/app/book/[slug]/page.tsx`), shown only once
  the reader has actually started that book — current-chapter %, overall %, a progress bar, and
  the projected finish date (or the "read a bit more" fallback).
- Verified against the real Neon DB: current/overall % computed correctly from a simulated
  sentence position; manually inserted a 3-days-ago snapshot and confirmed the projection math
  (rate → remaining days → projected date) comes out right before deploying.
- Listening time left (2026-10-28): the library shows "N시간 M분 남음" next to each book's %, and
  "듣기 N시간" (whole book) for books not started. `computeListenSecondsLeft` in progress.ts sums
  the characters after the saved sentence (untranslated chapters count as the average chapter)
  × seconds per character measured from cached Aoede clips: ko 0.16, en 0.069.

## TTS highlight-sync rewrite (2026-07-24, third post-deploy follow-up)

Bug report: "하이라이트가 오디오를 제대로 안따라가네" (highlight doesn't properly follow the
audio). Root cause found in `src/lib/speak.ts` (ported near-verbatim from Wordflow): sentence
chunks were fetched as separate MP3s, **concatenated as raw compressed bytes**, and each chunk's
duration was **measured independently** via a throwaway `<audio>` element's `loadedmetadata`. Each
independently-encoded MP3 carries its own small encoder priming/padding, so "sum of each clip's
own reported duration" drifts from how long the glued-together file actually plays — compounding
with every chunk. Wordflow's short Bible-passage chunks rarely hit enough chunks for this to be
visible; a Storyflow chapter (measured: chapter 1 = 125 sentence chunks) has plenty.

**Fix:** decode every chunk to exact PCM via the Web Audio API (`decodeAudioData`), concatenate
the *decoded samples* (not the compressed bytes), and derive chunk-boundary offsets from
`AudioBuffer.duration` — sample-accurate by construction, no more measure-vs-reality gap. The
combined buffer is re-encoded as a WAV blob for playback (kept using a single `<audio>` element
throughout, not raw Web Audio playback, to preserve the mobile background-playback reliability the
original MP3-concatenation design was built around — see the file's header comment).

**Two further bugs found and fixed while validating this at real chapter-length scale** (a 125-chunk
chapter, not a handful of Bible verses):
1. **Main-thread freeze on WAV encoding.** The obvious `DataView.setInt16` per-sample encode loop
   is fine at Bible-passage scale but froze the tab for what field-testing suggested was a minute
   or more at chapter scale (56.9M samples for one chapter at the original 48kHz). Fixed by writing
   into a plain `Int16Array` view over the same buffer instead — a JIT-optimized indexed store, not
   a per-call DataView operation. Measured: full pipeline (fetch+decode+concat+encode) for a
   125-chunk, ~20-minute chapter dropped to ~1 second.
2. **Oversized output file.** 48kHz 16-bit mono WAV for a 20-minute chapter is 100MB+ — real memory
   pressure on mobile even though desktop Chrome handles it. Switched to rendering the concatenated
   buffer through an `OfflineAudioContext` at 16kHz (plenty for clear speech, well above
   telephone-quality 8kHz) instead of a plain `AudioContext.createBuffer` — this both resamples and
   concatenates in one pass, cutting file size roughly 3x with no code-complexity cost (replaced
   the old manual `concatenateBuffers` loop entirely).

**Verification status — read before assuming this is fully confirmed working:** the data pipeline
(fetch → decode → resample/concatenate → WAV-encode) was verified correct and fast via direct
instrumented script execution against the real deployed chapter-1 data (~1s total, confirmed via
`performance.now()` timing at each stage). A real user click was also confirmed (via temporary
console instrumentation, since removed) to drive the actual app code through the full pipeline
successfully. **What was NOT conclusively verified**: whether audio actually starts audibly
playing and highlighting visibly tracks it, in a real browser — the claude-in-chrome automation
environment used for testing had unreliable click registration and never produced a confirmed
"playing" state for `<audio>` elements even for tiny, known-good files, which looks like an
environment limitation (no real audio sink in that automation context) rather than an app bug, but
this was not proven either way. **Ask the operator to verify a real chapter playthrough (audio +
highlight sync) on an actual device before considering this closed.**

## Second book: 채털리 부인의 연인 + illustrations (added 2026-10-05)

- Background: the operator saw Degas nudes at the Norton Simon Museum and wanted sensual, frank
  classics plus the art itself. Plan agreed on: (1) Lady Chatterley's Lover with public-domain
  paintings as illustrations, then (2) an original art-history "museum tour" book in the spirit of
  Gombrich's *Story of Art*. Gombrich itself is in copyright, so the tour is newly written around
  open-access artworks rather than rewritten from his text.
- Source: Project Gutenberg #73144 (unexpurgated 1928 Florence text), `data/chatterley-source.txt`.
  `src/db/ingestChatterley.ts` (`npm run db:ingest-chatterley`) splits each of the 19 chapters at
  paragraph boundaries into parts of at most about 3.5k words, giving **42 `chapters` rows**.
  `sourceTitle` holds labels like "Chapter X · Part 2 of 5".
- Illustrations: new `chapter_illustrations` table (migration 0004). There is one hand-curated
  Met/AIC public-domain artwork per part, with bilingual captions, stored in
  `data/chatterley-illustrations.json`. Re-running the ingest replaces them. They are rendered
  above the story text and outside the TTS chunks.
- Generation changes in `generateChapter.ts`, affecting all books:
  - Korean and English are now two parallel calls instead of one bilingual call.
  - There is no advisory-lock transaction any more. The write is conditional on `generatedAt IS NULL`.
  - Per-book `BOOK_GUIDANCE` (Chatterley: keep the love scenes as frank as Lawrence wrote them, no more).
  - Per-book `BOOK_MODELS` (Chatterley uses Sonnet 5.5). Haiku on an English source produced
    near-verbatim English and a stiff, literal Korean.
  - Measured on Sonnet: about 200s per part, so the chapter route sets `maxDuration = 300`.
  - The whole book costs about $6 to generate.

## Third book: 미술관 산책 art-history tour (added 2026-10-05)

- Slug `art-tour`. The format is one artwork per chapter, 60 chapters, Egypt → Klimt/Schiele, with an epilogue
  back to Degas and Norton Simon. A recurring "nude" thread runs through it (Kenneth Clark's naked/nude
  vs. Berger's "who is looking").
- `data/art-tour.json` is the curated outline: for each chapter, an English fact sheet (`notes`) plus
  1–2 images (Met/AIC public domain; Wikimedia only for 2D PD-Art paintings).
  `npm run db:ingest-art-tour` loads it. Editing a fact sheet clears `generatedAt`, so that
  chapter regenerates.
- Generation uses `BOOK_ROLES["art-tour"]` (original docent-style writing, not a retelling) on
  Sonnet. It takes about 45s per chapter.

## Hand-placed bookmarks (added 2026-10-05)

- The `saved_marks` table (migration 0005) is separate from the automatic `bookmarks` resume
  pointer. A mark can be a sentence (chunkIndex+lang) or a whole chapter, with an excerpt
  snapshot and a note.
- In a chapter, the 🔖 button toggles bookmark mode. The book page has a "내 북마크" list that
  links with `?at=&lang=`.

## iPhone app (added 2026-10-05)

- `ios/` is an XcodeGen WKWebView shell around `storyflow-pied.vercel.app`, ported from
  `wordflow/ios`. Bundle ID `com.slstudio.storyflow`, team DX4YLNP9RK.
- Build: `cd ios && xcodegen generate`, then `xcodebuild ... archive` with the archive and
  derived-data paths **outside iCloud**, then `-exportArchive` with ExportOptions
  (`method app-store-connect`, `destination upload`).
- Bump `CURRENT_PROJECT_VERSION` in `project.yml` for every upload.
- Distributed via TestFlight as of 2026-10-05. Build 0.1 (1) is installed on the operator's
  iPhone.
  - App Store Connect app: **"Storyflow SL Studio"** (id 6819523487). The name "Storyflow" was
    taken on the App Store. The home-screen name is still "Storyflow".
  - The internal TestFlight group "Me" has automatic distribution on.
- Setup lessons:
  - "Error Downloading App Information" on upload meant there was no app record yet.
  - Automatic signing archived fine, but it did **not** register the bundle ID. The bundle ID
    had to be added by hand in Certificates, Identifiers & Profiles before it showed up in
    the App Store Connect "New App" form.
- Native narration (build 0.1 (2), 2026-10-06): playback crackled under CarPlay only. Inside the
  app, `speak.ts` now hands the finished WAV to `ios/Storyflow/NativeAudio.swift` through the
  `storyflowAudio` message handler (`src/lib/nativeAudio.ts`), and AVAudioPlayer plays it. The
  likely cause was the web view `<audio>` being fed by a throttled background web process. This
  was not verified in a car at the time. Browsers and build 1 still use `<audio>`.
- iPad (build 0.1 (5), 2026-11-07, chairman's ask via the control tower): `TARGETED_DEVICE_FAMILY`
  "1,2"; iPad gets all four orientations, iPhone stays portrait-only. No layout change was needed —
  the web app already draws everything in a centered `max-w-2xl` (672pt) column. Archives are kept
  at `~/.slstudio/testflight/archives/com.slstudio.storyflow.xcarchive` (the tower re-uses them).
- App icon: `src/lib/appIcon.tsx` `ICON_SVG` is the single source. The iOS
  `AppIcon.png` is rendered from it at 1024px with alpha stripped.

## Offline downloads (added 2026-10-10)

- Ask: "넷플릭스나 유튜브처럼 다운받기". The book page has a "Download for offline" panel. It
  saves text and pictures for the whole book, plus narration for the next 3/5/10 chapters or all
  of them, in KO, EN, or both. Settings > Downloads shows sizes and deletes per chapter, per book,
  or audio only. There is an optional auto-delete of narration for finished chapters.
- `src/lib/offline.ts` downloads into Cache Storage, and `public/sw.js` serves from it.
  - Pages and JSON are network-first with a 5s fallback to the saved copy.
  - Images are keyed by source URL, ignoring the optimizer width.
  - `/api/speak` chunks are cache-first.
  - Offline `POST /api/bookmarks` is queued (latest per book) and replayed when back online.
  - The download manifest is in localStorage under `storyflow:offline`.
- iOS: WKWebView runs service workers only for App-Bound Domains. `WKAppBoundDomains` and
  `limitsNavigationsToAppBoundDomains` were added in build 0.1 (3). This was confirmed in the
  Simulator: the SW registered and created its caches.
- Verified with headless Chrome against a local production build, with the server stopped for the
  offline part. That covered download, opening saved chapters, next-chapter links, playing saved
  narration, the notice on unsaved chapters, and deletes. Narration measured about 1MB per
  art-tour chapter.
- Pictures: the 55 Wikimedia and Art Institute of Chicago images are now in
  `public/illustrations`.
  - Wikimedia answered bursts with 429, which left pictures blank and broke downloads.
  - AIC 403s any foreign Referer and blocks Vercel's servers.
  - The Met is still hotlinked through the image optimizer.
  - DB rows were repointed and the `data/*.json` files updated.

## Status

- 2026-07-24: Idea scoped, first book picked (삼국지). Repo created at
  https://github.com/slee8495/storyflow — pushed public (operator OK'd this; the personal-use-only
  constraint above is about the *app/service* not being distributed or monetized, not about the
  code being visible — same as how Wordflow's repo is also public).
  **The app is fully built, infra-provisioned, content-ingested, and verified working
  end-to-end against the real production database**, including one real Claude-generated
  chapter. Nothing scoped for this session remains outstanding. See "Architecture as actually
  built", "Infrastructure", and "Source text" above for what exists and how it was verified.
  **Deployed to production**: pushed to `main` (GitHub-connected → Vercel auto-build, ~29s,
  succeeded) — **live at https://storyflow-pied.vercel.app**. Verified live: `/` and `/api/books`
  both 200, correctly reading from the same Neon DB (120-chapter 삼국지 metadata + the one
  already-generated chapter 1 both show up in production, no separate seeding needed since it's
  the same `DATABASE_URL` across environments).
  Possible next steps (none committed to yet — bring back to the operator before doing any of
  these): pre-generate more/all chapters ahead of time instead of lazily; source a second book;
  review generation quality across a wider sample of chapters (only chapter 1 has been read so
  far); try it as an installed Safari PWA on a phone against the production URL above.

## For the next Claude session picking this up

Read this whole file first — it's the complete context, nothing important was discussed outside
of it. **This is a complete, working, deployed-infra app as of 2026-07-24** — not a from-scratch
or partial build. Before assuming something is missing or broken, check "Status" above and verify
against the live Neon DB / Vercel project rather than re-deriving from just reading source files.
The repo has no *required* next step right now — treat any further work as the operator's explicit
new ask, not an inferred TODO. Don't add auth, billing, multi-user, or public-facing deployment
features without first re-confirming the licensing/personal-use constraint above with the operator
— that scope hasn't changed as of this writing.

## Narration voice: Gemini TTS "Aoede" (2026-10-12)

- `openai/tts-1` ("nova") read quoted dialogue in the same flat cadence as narration. Switched to
  `google/gemini-3.8-flash-tts`, voice Aoede, with a performance prompt (`SPEECH_INSTRUCTIONS` in
  `/api/speak`) — picked by ear from side-by-side samples (Gemini Kore/Aoede, Microsoft MAI,
  Fish Audio) on Chatterley ch.17 dialogue, in both Korean and English.
- Gemini only returns 16-bit WAV (~3.7x the MP3 size), so the route re-encodes to 64 kbps mono MP3
  (`src/lib/ai/wavToMp3.ts`, `@breezystack/lamejs` — its CommonJS build exports nothing, so it
  only works through the ESM import Next.js uses; `tsx` scripts can't load it).
- Blob keys moved to `tts/gemini-aoede/…`; old `tts/nova/…` files are simply unused. Every chunk is
  regenerated on first play (~5-10s per chunk, chunks fetched in parallel).
- Speech URLs carry `&v=aoede` (`VOICE_VERSION` in speak.ts) so the browser's year-long HTTP cache
  can't replay the old voice. Narration downloaded before the switch stays under the old URL; the
  service worker falls back to it offline. Re-download a chapter's audio to get the new voice.

## Narration voice: Grok TTS "iris", Brownie's voice (2026-12-01)

- The reader's favorite voice is Brownie's (sl_strength `/api/speak`: `spacexai/grok-tts`, voice
  `iris`). Picked by ear after hearing the same Gatsby ch.2 scene in Aoede, iris, and iris with
  speech tags — the tagged one won. Wordflow switched the same day.
- Grok ignores `instructions` (the SDK warns so). Acting comes from xAI speech tags inside the text:
  inline `[pause] [long-pause] [laugh] [sigh] [breath]`, wrapping `<whisper> <slow> <soft>`. No
  emotion tags exist. `src/lib/ai/speechTags.ts` has Haiku place them per chunk on a fresh
  generation only (the audio is cached in Blob after that). The result is rejected — plain text is
  spoken instead — unless stripping the tags gives back the exact same characters (whitespace and
  quote style aside: Haiku turns “ ” into ").
- Grok returns MP3, so `wavToMp3.ts` is gone (`@breezystack/lamejs` is still in package.json).
- Blob keys are `tts/grok-iris/…`, keyed on the untagged text; URLs carry `&v=iris`.
- iris is faster: 0.129 s/char Korean, 0.059 English (Aoede 0.16 / 0.069) — `SECONDS_PER_CHAR`
  in progress.ts.
- Films (worktree-chapter-film branch, not merged or running) narrate through this same route, so
  any film made after the deploy gets iris.

## Fanny Hill (2026-10-14)

- Fourth book, slug `fanny-hill`: John Cleland's Memoirs of a Woman of Pleasure, Project Gutenberg
  #25305 (Isidore Liseux edition "from the original text, London 1749" — unexpurgated). Source in
  `data/fanny-hill-source.txt`, ingested by `npm run db:ingest-fanny-hill` (run `db:seed` first).
- The novel is two letters, split like Chatterley at paragraph boundaries (≤3500 words) into 25
  rows: Letter I parts 1–12, Letter II parts 1–13. Sonnet, as for Chatterley. No illustrations.
- `BOOK_GUIDANCE["fanny-hill"]` asks for the erotic scenes in full, like Chatterley's, with one
  fixed limit: everyone in a sexual scene is retold as an adult (Cleland's Fanny starts "not quite
  fifteen", and a few partners are teenagers) — so part 15 (Louisa's childhood) comes out short.
  Adult scenes, including Mr. Crofts and good-natured Dick, follow the source's frankness (parts 3
  and 22 were regenerated after the first run had toned those down).
- Each changed Fanny Hill chapter opens with an adaptation note saying what the source has and
  what the retelling changed (`src/lib/adaptationNotes.ts`, keyed by slug + chapter, rendered
  above the story in the chapter page). Chapters 1–15, 17, 21 and 22 have one.

## The Great Gatsby and Anna Karenina (2026-10-15)

- Picked by the user as "literary masterpieces" to read alongside Fanny Hill (Madame Bovary was
  prepared first by mistake, then removed before generating — the user wanted candidates first).
- `gatsby`: Gutenberg #64317 (US public domain since 2021). 9 chapters split at paragraph
  boundaries into 19 rows. `anna-karenina`: Gutenberg #1399, Constance Garnett's translation. 239
  short chapters grouped within each part into 134 rows of ≤3500 words.
- Both on Sonnet, with BOOK_GUIDANCE that keeps each author's voice and fixes name spellings
  (Russian names especially, which appear as full name, patronymic, surname and nickname).
- `src/db/splitParts.ts` holds the shared splitter and chapter insert used by these two ingest
  scripts; the older Chatterley and Fanny Hill scripts keep their own copies.

## 삼국지 retold in much easier Korean (2026-10-15)

- The first retelling (Haiku, generic prompt) read like a literal translation full of Sino-Korean
  literary words; the reader found it too hard. Switched 삼국지 to Sonnet with
  `BOOK_GUIDANCE.samgukji`: spoken-storyteller Korean, short sentences, native words over 한자어,
  titles and terms glossed in parentheses on first use, quoted poems paraphrased. All 120 回
  regenerated (chapter 1 was the only one generated before).

## Pregeneration on the operator's Claude subscription (2026-10-15)

- At the operator's request, the remaining Anna Karenina and 삼국지 chapters are written by
  Claude Code (Max subscription) instead of AI Gateway credits, a daily batch over several days.
  `src/db/exportPending.ts <slug> <dir>` writes a `<n>.job.md` per ungenerated chapter with the
  exact prompts (`generationPrompt` in generateChapter.ts, shared with the API path); subagents
  write `<n>.out.md` (four `===TITLE_KO/STORY_KO/TITLE_EN/STORY_EN===` sections);
  `src/db/importWritten.ts <slug> <dir>` validates (complete endings, English ≥50% of source
  length for non-Chinese sources) and writes only still-ungenerated rows. Roughly 50k subagent
  tokens per chapter.
- The schedule (since 2026-10-25) is a launchd job on the operator's Mac,
  `~/Library/LaunchAgents/com.slstudio.storyflow-nightly.plist`, 02:47 daily, running
  `scripts/nightly/nightly.sh`: it exports pending jobs, runs `claude -p` with
  `scripts/nightly/prompt.md` (8 chapters, two sonnet subagents, then import), logs to
  `~/Library/Caches/storyflow-nightly/nightly.log`. Needs only the Mac awake, no open Claude
  session. When nothing is pending it runs `done.md` once (notify, docs line, commit) and unloads
  itself. Before that it was a session-only cron.
- 2026-10-29: the operator dropped 삼국지 to read Anna Karenina (already complete). The launchd job
  was unloaded and its plist removed, and the 삼국지 book row was deleted (chapters, bookmarks,
  progress cascade). No backup kept, at the operator's word ("완전히 지워도 돼").
  `scripts/nightly/` stays for a
  future book; `ingestSamgukji.ts` can rebuild the book from source. On-demand generation via the
  API still covers any chapter the reader opens before its batch arrives.
- The library shows "번역 중 ready/total" and the book page a progress banner; untranslated chapters
  are dimmed in the chapter grid and marked "준비 중" in the list view. `/api/books` returns
  `readyChapters`.

## Finished books and reading stats (2026-10-18)

The library has four tabs: **읽는 중** (Reading), **다 읽음** (Finished), **보관함** (Archived, added 2026-10-19) and **독서 기록** (Stats). The operator asked for this so finished books move out of the way, with the date each was finished, plus a dashboard of books per month and per year.

- **Data:** `finished_books` holds one row per reader+book with `finished_on`, the reader's *local* calendar day sent by the client. Migration 0006.
  - API: `/api/books/[slug]/finish` (GET / POST `{readerId, finishedOn}` / DELETE).
  - `/api/books` now also returns `finishedOn` and `lastReadAt` (the bookmark's `updatedAt`).
- **Marking a book finished:** `FinishControl` ("다 읽었어요"). It appears on the book page and at the end of the last chapter. Once a book is finished it shows the date, with "날짜 바꾸기" (date picker, for backfilling) and "아직 읽는 중으로 되돌리기" (deletes the row). Nothing is marked finished automatically.
- **Ordering:** the Reading tab always puts the most recently opened book on top (operator ask), with unstarted books last. The Finished tab is newest-finished first.
- **Stats:** `ReadingStats` is computed client-side from the library response. It shows this-month / this-year / all-time tiles, a 12-month bar chart for a selectable year with that year's finished books listed, and a per-year tally.
- **Archived (보관함):** for a book the operator stopped mid-way and wants to finish later.
  - `archived_books` holds one row per reader+book (migration 0007); the API is `/api/books/[slug]/archive`.
  - The book page shows "📦 나중에 읽기" next to "다 읽었어요", and "다시 읽는 중으로 꺼내기" while the book is archived.
  - The bookmark is untouched, so "이어읽기" still resumes where the reader stopped. Marking an archived book finished removes the archive row.
  - Cards in the Finished and Archived tabs open the book page (where they can be moved back) rather than jumping into a chapter.

## Reading plan: 15 classics, translated nightly in the operator's order (2026-10-29)

- The operator picked what to read after Anna Karenina, in order: The Brothers Karamazov, Crime and
  Punishment, War and Peace, Moby-Dick, Don Quixote, The Count of Monte Cristo, Les Misérables, the
  Odyssey, the Iliad, the Divine Comedy, Madame Bovary, Jane Eyre, Pride and Prejudice, Great
  Expectations, David Copperfield (the operator wrote 리 미제라블 / 위대한 기대; the app uses the
  standard Korean titles 레 미제라블 / 위대한 유산). All public-domain Gutenberg texts — Garnett for
  Dostoevsky, the Maudes for War and Peace, Ormsby, Hapgood, Butler's prose Homer, Longfellow's Dante,
  Marx-Aveling's Flaubert.
- `src/lib/bookQueue.ts` is the catalog: metadata, Gutenberg id, chapter/part heading regexes, a
  `startAt` for books whose contents list or preface would otherwise parse as a chapter, and the
  retelling guidance (fixed Korean/English name spellings; Homer's Roman names → Greek ones). The
  generic `src/db/ingestGutenberg.ts` groups chapters into rows of ≤3,500 words like Anna Karenina
  and cuts back matter (footnotes, Hugo's letter). Dry run: 1,607 rows in all, ~201 nights at 8.
  Sources download to data/gutenberg/ (gitignored).
- The order lives in the DB table `reading_plan` (shared, not per reader), edited on the
  "읽을 책 예정 순서 / Projected order" page (`/plan`, linked from the library): move up/down,
  remove, add back. `GET/PUT /api/plan`. Anna Karenina is first, as the book being read now. Each
  entry shows its status and a projected "done around" date (8 rows a night from 06:00, front to back).
- The launchd job now runs at 06:00 (first run 2026-10-30) from `/Users/stanlee/SLStudio/storyflow`.
  `src/db/nextJobs.ts` walks the plan, ingests a book when its turn comes, and exports up to 8 jobs;
  `prompt.md` has `claude -p` translate them with two sonnet subagents and import. With nothing left
  it posts one macOS notification. Karamazov was ingested on 10-29 so it shows in the library.
- Listening time for a book with nothing translated yet is estimated from its source length ×
  0.48 (ko) / 0.9 (en), the retelling-to-source ratio of the novels already written.


## Theme setting (2026-10-29)
Settings → 화면 테마: 기기 설정 / 밝게 / 어둡게 / 야간. Stored in localStorage (`storyflow:theme`), applied as `data-theme` on <html> before first paint. 야간 = black page with dim warm text (low blue light) for reading in a dark room. `dark:` utilities follow the same rule via a custom variant in globals.css.

## Continuous listening and the Apple Watch app (2026-11-13)

Operator's ask: "시계 앱 만들자 … 시계로도 오디오 언제든 어디서든 left 했던데부터 계속 읽고. 쉽게 키고 쉽게 멈추고 … 챕터가 끝나면 오디오에서 82장 이런식으로 말하고 다음챕터 알아서 읽어주게 — 폰이던 컴퓨터이던 패드이던 시계던 다."

- **Web (phone app, iPad, browsers):** when a chapter's narration ends and the next chapter is
  translated (`nextReady` on the chapter API), the next one plays by itself with "82장. 제목." /
  "Chapter 82. Title." spoken first, in the same language. `src/lib/chapterTrack.ts` builds the
  track; `PlaybackProvider.playTrack` prepares the next chapter's audio (`prepareSpeech`) while the
  current one plays, so the phone app with the screen off only needs a hand-off. The listening
  position is saved by the track (no longer by the chapter page), so it keeps saving across
  chapters. The open chapter page follows playback to the next chapter.
- **Watch app (`ios/StoryflowWatch`, bundle `com.slstudio.storyflow.watchkitapp`):** standalone
  SwiftUI app embedded in the iPhone app (watchOS 10+). It plays on its own (watch Wi-Fi/LTE +
  AirPods — watchOS only plays long-form audio over Bluetooth), streaming each ~200-character
  chunk's mp3 from `/api/speak` with AVQueuePlayer. `SpeechChunks.swift` is a port of
  `splitIntoChunks`; it must stay identical to the web's (checked 2026-11-13 on six Korean/English
  chapters: all chunks match) so positions and the Blob TTS cache are shared. Picks the reader once
  from `GET /api/reader`; resumes the most recently read unfinished book from its saved sentence;
  big play/pause button, book list, next-chapter button, language picker. Saves the position on
  every chunk and appends the next chapter (with the spoken intro) when four clips are left.
  Verified in the watchOS 26.5 simulator with the `devtest` reader: plays, saves the position,
  moves from chapter 1 to 2 by itself.
- **Build 0.1 (7), 2026-11-13:** on the operator's real watch the narration came out of the watch
  speaker, not the paired Bluetooth headphones. Build 6 started playback even when the long-form
  audio session didn't come up (and cleared the error text), and watchOS then played through the
  speaker. Now it plays only once the session is active (mode `.default`, policy `.longFormAudio`,
  as in Apple's sample — was `.spokenAudio`); otherwise it shows "블루투스 헤드폰을 연결해 주세요".
  It also pauses when the headphones disconnect. Not reproducible in the simulator (no Bluetooth
  route), so verified by build only.
- **Build 0.1 (8), 2026-11-13 — the watch is a remote when the phone is nearby.** Build 7 still
  played from the watch speaker: the operator's headphones are paired to the iPhone, not the watch,
  and a standalone watch app can only use headphones paired to the watch. Now, whenever the phone is
  reachable (WatchConnectivity), the watch's buttons go to the iPhone app
  (`ios/Storyflow/PhoneRemote.swift`), which plays with the same native `Narrator`
  (`ios/Shared/`, shared by both targets) — sound comes from the phone and whatever it's connected
  to. iOS wakes the app in the background for the watch's message. Starting it stops the web
  narration (`window.__storyflowStopPlayback`) and vice versa (NativeAudio "begin" stops the
  Narrator); lock-screen buttons go to whichever is playing. Away from the phone the watch still
  plays by itself. The watch shows 📱 before the book title in phone mode.
- Operator, same day: no next-chapter button on the watch ("잘못 누르면 다음 챕터 넘어가지고 오히려
  불편해") — it's now ◀︎ one chunk back · play/pause · one chunk forward ▶︎.
- Verified with a paired iPhone 17 Pro + Apple Watch Ultra 3 simulator: the watch's play reached the
  phone, the phone played and saved the position, the watch showed 📱 and the chapter.
- **Build 0.1 (9), 2026-11-13:** operator: the first play came from the phone, but after pause →
  play on the watch it restarted the chunk and played from the watch speaker. Build 8 chose phone vs.
  watch by `isReachable` on every press; it briefly reads false (e.g. wrist raised, screen waking),
  and the watch then silently started its own player from the saved chunk. Now the watch always
  sends to the phone when the iPhone app is installed (`isCompanionAppInstalled`), retries twice a
  second apart, and on failure says "폰에 닿지 않아요" with a "⌚️ 워치로 듣기" button — the watch
  only plays by itself when chosen. The phone's Narrator re-activates its audio session on every
  play. Verified in the paired simulators with `-autoplay -pauseResume`: stays on the phone.
- **Build 0.1 (10), 2026-11-13:** operator: after a long pause, pressing play gave "chaos" — the watch
  speaker and the phone's headphones reading different places at once. The watch app's own player
  had lock-screen/headphone (MPRemoteCommandCenter) handlers, so a play from the headphones or the
  watch's Now Playing screen started the watch player from the saved chunk while the phone resumed.
  Now every play control on the watch goes through `PhoneLink.command`: in phone mode it stops any
  watch playback and sends to the phone; the watch plays only after "⌚️ 워치로 듣기" (which first
  pauses the phone). Paired-simulator `-autoplay -pauseResume` still stays on the phone.
- **Build 0.1 (11), 2026-11-13 — playback diagnostics.** Operator: after a long pause, play from the
  watch gave no sound at all; Vercel request logs showed the phone made no requests at that point.
  The phone's system log needs root on the Mac (`log collect --device-udid` → "Must be root"), so
  both apps now post short events to `POST /api/log` (`StoryflowAPI.log`): watch button and where it
  went, send failures, what the phone received and whether it was in the background, audio session
  activation, AVPlayer status/waiting reason, item failures. Read them with
  `vercel logs --cwd <main checkout> --since 1h --json` and keep `requestPath == "/api/log"` (each
  line is `{"tag":"storyflow-log",...}`). Likely cause being guarded against: iOS refusing to start
  a non-mixable session for an app woken in the background — the phone now retries with
  `.mixWithOthers` and switches back once sound starts. Unconfirmed until the next real failure.
- **Build 0.1 (6)** (iPhone app + watch app) archived 2026-11-13. The first upload was blocked by
  Apple ("PLA Update available" — the account holder had to accept the updated Program License
  Agreement); after the operator accepted it, it uploaded the same evening. The tower's renewal
  archive (`~/.slstudio/testflight/archives/com.slstudio.storyflow.xcarchive`) is now build 11
  (build 5 kept beside it as `-build5`). The archive is also at
  `~/.slstudio/storyflow-build/Storyflow-build11.xcarchive` (latest); upload with
  `xcodebuild -exportArchive -archivePath ~/.slstudio/storyflow-build/Storyflow-build11.xcarchive -exportOptionsPlist ~/.slstudio/storyflow-build/ExportOptions.plist -exportPath ~/.slstudio/storyflow-build/export -allowProvisioningUpdates`.

## Share link (2026-11-21)

The operator's wife reads through a second web link — **https://storyflow-share.vercel.app**,
Vercel project `storyflow-share` (same repo, same Neon DB, her own reader name → her own progress).
It is not git-connected: deploy it with `vercel deploy --prod` from a checkout linked to
`storyflow-share` (`vercel link --project storyflow-share`). Env on that project: `DATABASE_URL`,
`APP_PIN` (her PIN, separate from the main app's), and `NEXT_PUBLIC_SHARE_BOOKS` — comma-separated
book slugs she can see (now `brothers-karamazov`). To share another book, add its slug there and
redeploy (it's inlined at build time). With that variable set (`src/lib/share.ts`): the library
lists only those books, every other book's pages and `/api/books/<slug>/**` are hidden by
`src/proxy.ts`, the reading plan (`/plan`, `/api/plan` — the main reader's global list) is blocked
and its link hidden, `GET /api/reader` returns no names, and the icon's leaning book is rose instead of
ink. Unset on the main project, so nothing there changes.
