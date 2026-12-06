# Yapsi 4.0 — See it. Say it.

Visual language-learning PWA: point the camera at anything, tap it, learn the word in 11 languages, and practise with an AI tutor that listens and corrects you.

## New in 4.0
- **Install button up front** — gold Install pill in the top bar and on the welcome screen (Android/Chrome one-tap; iPhone shows Add-to-Home-Screen steps). Hidden once installed.
- **AI listens and corrects** — every chat reply can include a “✎ Try saying…” correction with a short why; Yapsi speaks the correction, then replies.
- **Live coach** — hands-free loop in the chat panel: speak → Yapsi corrects + replies out loud → listens again.
- **Pronunciation check** — “Repeat word” scores what you said and, if it’s off, models the word slowly and gives an AI tip.
- Settings: level (Beginner/Intermediate/Advanced) and corrections on/off.
- Maskable icons, Apple touch icon, offline caching, Cloudflare headers.

## Deploy — Cloudflare (Workers or Pages)
**Workers (dashboard “Create → Import a repository”):** works out of the box via `wrangler.jsonc` + `worker.js`. Build command blank, deploy command `npx wrangler deploy`. Add `ANTHROPIC_API_KEY` under the Worker’s Settings → Variables and Secrets (as a Secret).

**Pages:**
1. Pages project connected to this repo, branch `main`, no build command, output directory `/`.
2. Settings → Variables and Secrets → add **ANTHROPIC_API_KEY** (or **OPENAI_API_KEY**). Optional `YAPSI_MODEL`.
3. The AI runs from `functions/api.js` at `/api`. Keys never reach the browser.

## Deploy — cPanel (fallback)
Upload everything except `functions/`. `api.php` needs PHP curl and `OPENAI_API_KEY`. The app auto-detects `/api` vs `api.php`.

Camera/mic need HTTPS and permission. Add auth + per-user quotas before a big public launch.
