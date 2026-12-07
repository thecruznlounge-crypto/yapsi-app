# Yapsi 4.1: See it. Say it. · https://yapsi.app

Visual language-learning PWA: point the camera at anything, tap it, learn the word in 12 languages, and practise with an AI coach that listens and corrects you.

## What's in 4.1
- **Locked-down AI**: `/api` only answers requests from yapsi.app, is rate-limited per IP (20/min), and can require a Cloudflare Turnstile check plus an optional daily cap.
- **Natural example sentences** in every language (りんごがあります, 사과가 있어요, Men yon pòm…).
- **Spanish (Latin America)** is now the default (carro, computadora, Latin American voice). Spanish (Spain) stays available.
- **"I speak" setting**: AI explanations, translations and corrections come in your own language (Spanish, Haitian Creole, French…).
- **Best voice per language**, with a notice when a device has no voice for it (common for Haitian Creole).
- **My dictionary** tabs: Words · Mistakes (every correction the coach makes) · Review (spaced repetition with streaks).
- Conversations are **saved per language**. Identified objects are **cached**, so the AI isn't called again for the same object.
- The **invite link** now opens yapsi.app straight into your language.
- **Instant launch**: a cache-first service worker that refreshes in the background.
- **Play Store prep**: privacy policy, manifest screenshots and shortcuts, and a `.well-known/assetlinks.json` template.
- Code split into `index.html` (layout) + `app.js` (logic) + `vocab.js` (words).

## Cloudflare setup (Worker `yapsi-app`)
Settings → Variables and Secrets:
| Name | Type | Needed |
|---|---|---|
| `ANTHROPIC_API_KEY` (or `OPENAI_API_KEY`) | Secret | Yes |
| `TURNSTILE_SITEKEY` | Text | Recommended. Create a free widget in Turnstile for yapsi.app |
| `TURNSTILE_SECRET` | Secret | Recommended |
| `YAPSI_MODEL` | Text | Optional |

Optional daily cap: create a KV namespace, then uncomment `kv_namespaces` in `wrangler.jsonc` with its id.

## Play Store (TWA via PWABuilder or Bubblewrap)
1. Package https://yapsi.app with package id `app.yapsi.twa`.
2. Paste the **app signing SHA-256** from Play Console into `.well-known/assetlinks.json` and push.
3. Privacy policy URL: https://yapsi.app/privacy.html

## cPanel fallback
Upload everything except `functions/`, `worker.js` and `wrangler.jsonc`. `api.php` needs PHP curl and `OPENAI_API_KEY`.
