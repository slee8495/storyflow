import { BOOK_QUEUE } from "@/lib/bookQueue";

// Cheaper model for chapter rewriting (structured, doesn't need frontier reasoning) — see
// docs/project-context.md for the cost estimate that justified this over a bigger model.
export const MODEL = "anthropic/claude-haiku-4.5";

// Per-book override, keyed by books.slug. On an English source (Lady Chatterley) Haiku
// clung to the original wording — near-verbatim "easy English" and a stiff, literal Korean
// translation. Sonnet actually rewrites; ~$6 for the whole 42-part novel vs ~$2 on Haiku.
export const BOOK_MODELS: Record<string, string> = {
  // Haiku's 삼국지 was accurate but read like a literal translation, full of Sino-Korean literary
  // words the reader found too hard. Making it genuinely easy takes a real rewrite, not a gloss.
  samgukji: "anthropic/claude-sonnet-5.5",
  chatterley: "anthropic/claude-sonnet-5.5",
  // Same reasons as Chatterley — an 18th-century English source Haiku would barely rewrite.
  "fanny-hill": "anthropic/claude-sonnet-5.5",
  // Read for their prose as much as their plots — Haiku would flatten both.
  gatsby: "anthropic/claude-sonnet-5.5",
  "anna-karenina": "anthropic/claude-sonnet-5.5",
  // Written fresh from fact sheets, so factual care and prose quality matter more than cost —
  // chapters are short (~600-900 words), ~$3-4 for the whole ~60-chapter book.
  "art-tour": "anthropic/claude-sonnet-5.5",
  // The reading-plan classics, same reasons as Anna Karenina. These are normally written on the
  // subscription (scripts/nightly/); this only matters if a reader opens a chapter before then.
  ...Object.fromEntries(BOOK_QUEUE.map((b) => [b.slug, "anthropic/claude-sonnet-5.5"])),
};

// Routed through AI Gateway's speech.() helper, not a plain model id string. Grok's "iris" is
// Brownie's voice (sl_strength); the reader picked it over Gemini's Aoede on 2026-12-01 after
// hearing the same Gatsby scene in both. Grok ignores performance prompts — acting comes from
// speech tags in the text (src/lib/ai/speechTags.ts). It returns MP3 directly.
export const SPEECH_MODEL_ID = "spacexai/grok-tts";
export const SPEECH_VOICE = "iris";
