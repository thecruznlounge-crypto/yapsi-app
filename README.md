# Yapsi 4.2: See it. Say it. · https://yapsi.app

Visual language-learning PWA: point the camera at anything, tap it, learn the word in 12 languages, and practise with an AI coach that listens and corrects you.

## New in 4.13: real Kreyòl voice
Phones don't ship a Haitian Creole voice, so the system was reading Kreyòl with another language's voice (often Spanish) and mispronouncing it.
- Kreyòl now plays through a **cloud Kreyòl voice** (OpenAI `gpt-4o-mini-tts`, told to read by Kreyòl spelling, not Spanish or French). Each line is cached on the phone, so it replays instantly and offline. Needs `OPENAI_API_KEY` on the server (optional `YAPSI_TTS_MODEL`, `YAPSI_TTS_VOICE`).
- Without the cloud voice (offline for a new line, or no OpenAI key), Yapsi reads Kreyòl with a **French voice after respelling it for French rules** (e → é, final consonants kept, hard g, s never z), which is far closer than Spanish.
- The same cloud voice steps in for any other language your phone has no voice for.
- **Speaking practice in Kreyòl** now listens with French recognition (no browser recognizes Kreyòl) and scores by sound instead of spelling.

## New in 4.12: more phrases and replies
- Phrasebook grows from 39 to 80 phrases in all 12 languages, with new tabs: **🙂 Everyday** (Of course, Really?, Wait a moment, Let's go, I'm hungry, Happy birthday…), **🍽️ Eating out** (a table for two, the menu, not spicy, I'm allergic to nuts, the check), **🛍️ Shopping** (just looking, smaller size, pay by card, too expensive, I'll take it).
- **🔁 Replies**: what people say to you and natural ways to answer (How are you? → I'm fine, thanks / Very well, and you? / Not bad / So-so).
- **🎭 Answer me**: someone says a line, you pick a natural reply, then say it out loud and get scored.
- New phrases flow into Pronounce, Fast ears and Sound it out automatically.

## New in 4.11: 🎨 Colors
- **Colors**: 11 basic colors in all 12 languages, with swatches, readings, 🔤 Sound it out tiles, 🔊 and 🎙️ say-it scoring. ➕ adds them all to your study plan.
- **🎯 Color quiz**: swatch → pick the word, hear the word → tap the color, and "what color is the 🍌?".
- **📷 Color hunt**: Yapsi names a color; point your camera's circle at something that color and hold it to score. 5 colors per hunt, best time saved.
- **Free look**: point at anything and Yapsi says its color out loud. Works offline (color detection runs on the phone).
- **Object colors**: when you scan or tap something, Yapsi also tells you its color, said the natural way with the object ("la taza roja" · the red cup). It shows on the tag and in the lesson with 🔊. If the AI can't tell, the phone measures the color where you tapped.
- In Play and on the Learn tab.

## New in 4.10: 👂 Fast ears
Native speakers talk fast. Fast ears trains your ear for it:
- Hear a line, then **tap every word you heard**, **put the words in order**, or **pick which line was said**.
- Speed adapts as you go: 🐢 Slow → 🚶 Easy → 🗣️ Normal → 🏃 Fast → ⚡ Native. Two clean rounds in a row speeds it up; a miss slows it down. Your level is saved per language.
- 🔁 replay anytime; 🐢 slower replay is there when you need it (it just won't count toward speeding up).
- After each round you see the line with 🔤 Sound it out tiles and its meaning.
- Uses the phrasebook, your saved Local ways and sentences from things you looked up. In Play and on the Learn tab.

## New in 4.9: 🔤 Sound it out
For Korean, Mandarin, Japanese and Arabic, every word and phrase now shows **which character makes which sound**, as tappable tiles:
- **Korean**: each syllable block with its sound, and the letters inside it (사 = ㅅ s + ㅏ a).
- **Mandarin**: each character with its pinyin syllable and tone (苹 píng · 果 guǒ).
- **Japanese**: each kana with its romaji (small ゃ/っ/ー handled), and kanji with their reading (outlined).
- **Arabic**: each letter, right to left, with its sound.
Tap any tile to hear just that character. Shown in lessons, review cards, pronunciation practice and the phrasebook. AI-identified Chinese/Japanese words now come with per-character readings too.

## New in 4.8: practice what you looked up
- **🗂️ My lookups** (Play): everything you scanned or searched, with its real photo. Tap one to reopen its lesson.
- **🖼️ Photo match**: a 10-round challenge built from your own photos: photo → pick the word, then word → pick the photo. Streaks, best score, XP. Tops up with everyday items if you have fewer than 4 lookups.
- **🗣️ Pronounce**: hear it (normal or 🐢 slow), say it, get a score and stars, plus an AI tip when a sound is off. Practise your lookups, any phrase set, or **🎯 Needs work** (anything under 70%).
- **💬 Phrases**: offline phrasebook in all 12 languages: 👋 Greetings, ❓ Questions, 💬 Responses, 🧭 Directions (39 phrases, with romaji / pinyin / Arabic transliteration / Korean romanization). Each has 🔊 and 🎙️ say-it scoring.
- Also on the Learn tab.

## New in 4.7: 🛣️ Other routes (how locals say it)
A local knows several roads to the same place; a native speaker knows several ways to say the same thing.
- After you say something to the coach (or in role-play), Yapsi shows **2–3 other ways a local would say it**, tagged 😎 Casual / 🙂 Everyday / 🎩 Formal, each with a short note on when people use it.
- If you made a mistake, the routes build on the corrected sentence. Tap 🔊 to hear one, or save it.
- Saved ones collect in **My dictionary → 🛣️ Local ways**.
- Turn it off in Settings → **Other ways to say it**.

## New in 4.6: 🎮 Play (My dictionary → Play)
- **XP & levels**: everything earns XP. A 🧊 streak freeze is earned every 7 days (hold up to 2) and covers one missed day.
- **Daily missions**: scavenger hunts like "find a 🌸", "something from the kitchen", "circle part of something", "trace 3 letters".
- **Home Dex**: a collection album with Kitchen / Home / Out & about sets, real photo thumbnails of what you scanned, and ✨ rare finds.
- **My places**: scan a room, tap 📍 Save place, and reopen it later with labels in whatever language you're learning.
- **Games**: ⚡ Speed match, 🃏 Memory, 🔤 Spell sprint.
- **⚔️ Duels**: play 10 words, then send a link. Your friend gets the same 10 words (no account needed).
- **🎭 Role-play**: 8 scenes (Miami cafecito window, restaurant, new neighbor, hotel, directions, market, ride, airport). The AI plays the other person, then grades you 1–5★ with tips and phrases.
- **📖 My story**: a short graded story starring the things you scanned. **🌏 Culture notes** appear on lessons.
- **🎧 Hands-free**: an audio loop for the car or a walk. **🎙️ My voice**: record and compare your first and latest clips.
- **🏅 Can-do badges** and a **📈 weekly recap** (with a Monday nudge).
- **Family mode** (Settings): a kid-friendly coach and stories.

## New in 4.4: foundations, from letters to joined sentences
The Learn tab is now a 5-stage path, and each stage is tappable:
1. **Letters & sounds**: alphabet (with each language's special letters and sound hints), hiragana/katakana, hangul jamo, 20 starter Chinese characters (pinyin + meaning) and the 28 Arabic letters. Each comes with an example word shown as a Native ⇄ Learning pair. **Trace** any letter with your finger; tracing is scored for coverage and accuracy.
2. **Words**: spell study-plan words from letter tiles (Japanese spells the kana reading, then shows the kanji). Korean builds syllable blocks (ㄱ+ㅏ=가), Chinese puts characters together (火+车=火车), and Arabic shows letter shapes by position.
3. **Sentences**: tile-built sentences (from 4.2).
4. **Joining sentences**: and / but / because / so / or, paired native ⇄ learning (pero ⇄ でも), with practice and AI-made extra exercises.
5. **Conversations** with the coach.

## New in 4.3: point, circle, or scan everything
- **Tap** a spot or **circle/trace** around something. A circle names exactly what's inside it: the whole car, or just the car door.
- **Multi-select**: mix up to 6 taps and circles (numbered). They're identified together in one AI call, and each gets its own tag.
- **Scan** (the bottom scan button) finds every main object in view at once.
- Tags stay on screen (up to 8). With 2 or more: **Use these together** (sentences combining them) or **Clear**.
- The AI sees your numbered yellow marks drawn on the image, so part-vs-whole is precise.

## New in 4.2: learning path
- **Native ⇄ Learning pairs everywhere**: tag, lesson, cards and lists show e.g. *Native (Español): el perro* next to *Learning (日本語): 犬 · いぬ · inu*. Offline readings cover Japanese (kana + romaji), Mandarin (pinyin) and Arabic, and Korean is romanized automatically.
- **Auto study plan**: anything you scan or search joins your plan (Settings → Add to my study plan). Each language starts you with 5 everyday items.
- **Words → Sentences → Conversations**: once a word is learned, its sentence unlocks and you build it from shuffled tiles. Three sentences unlock guided AI conversations with your learned words.
- **Test my level**: word quiz, sentence builds and AI grammar questions set your level for each language and place you on the path.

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
