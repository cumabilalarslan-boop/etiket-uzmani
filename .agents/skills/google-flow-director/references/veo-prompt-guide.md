# Google Flow Prompt Craft Guide (Omni 1.2 Flash & Veo 3.1)

Reference guide for writing high-adherence prompts for Google Flow (`https://flow.google.com`) and the Gemini Omni / Veo APIs.

## 1. Six-Part Cinematic Prompt Formula

Structure every shot prompt in this exact order so `Omni 1.2 Flash` or `Veo 3.1` locks onto subject, motion, and atmosphere:

1. **Shot Framing & Lens:** e.g., `Vertical 9:16 medium close-up, 35mm lens, natural smartphone UGC aesthetic, shallow depth of field`
2. **Subject & Ingredients:** Reference Flow assets with `@handle` (e.g., `@host holding a cream knit sweater in a bright clothing store`)
3. **Action & Timing:** One clear physical action sized for `4s`–`8s` (never cram 3+ plot beats into a single clip)
4. **Setting & Environment:** Specific real-world textures, background depth, subtle natural movement
5. **Lighting & Color Palette:** Key light direction + brand-consistent color tone (e.g., `soft daylight from store skylight, warm cream and forest green accents`)
6. **In-Prompt Camera Movement:** Always specify **one** deliberate camera move inside the prompt text (current Google Flow has no separate Camera Control menu).

## 2. Camera Movement Vocabulary

Use one clear move per shot:

- **UGC / Authentic:** `Subtle handheld breathing`, `Natural POV tilt down toward garment care tag`, `Quick handheld push-in`
- **Commercial / Product:** `Slow macro dolly-in`, `Smooth 45-degree orbit around product`, `Rack focus from fabric weave to care label`
- **Storytelling / Reveal:** `Over-the-shoulder close-up`, `Slow pull-back to reveal store rack`, `Locked-off tripod frame`

## 3. Native Audio, SFX & Turkish/English Dialogue

- **Ambient bed:** Define acoustic realism (`quiet boutique store ambience, soft background retail hum`).
- **Foley / SFX:** Tie sounds to visible motion (`crisp rustle of fabric care label, subtle camera shutter click`).
- **Spoken Dialogue:** Keep to **1 short sentence (max ~10–14 words)** per 4–6s clip; state speaker, language, and vocal delivery:
  - Example: `@host speaks naturally in Turkish with a surprised, friendly tone: "Üç bin liralık kazağın etiketine baktım, içi tamamen polyester çıktı!"`
- **Tip for crisp Turkish VO:** If Veo/Omni dialogue pronunciation drifts on technical words, generate clean clips with ambient/SFX only (`no spoken dialogue`) and add crisp Turkish narration via `gemini-api-cli` TTS or `invideo` voiceover during timeline assembly.

## 4. Ingredients & Visual Continuity Best Practices

- **Neutral Reference Stills:** Generate character/object Ingredients in Flow `Image` mode (`Nano Banana 2.1` or `Nano Banana Pro`) with clean, even lighting and uncluttered backgrounds so Flow can re-light them accurately across scenes.
- **Max 1–3 Ingredients per shot:** More than 3 `@handles` increases blending/identity drift.
- **Exact Shot Continuity:**
  - Use **`Save frame`** on the last clean frame of S01 in Flow's editor and attach it to **`Video -> Frames` (`Start` slot)** for S02.
  - Or use **`Extend`** directly on the clip timeline for continuous single-take motion.
- **App UI Integrity:** AI video models still distort dense UI text. For the app result screen shot, either upload a **real app screenshot** as a `Frames` reference OR composite the real screen recording / 9:16 Story card cleanly in **InVideo** during assembly.

## 5. Model & Credit Budget Strategy (Google Flow)

Always check Flow's live credit readout (`Generating will use <N> credits`) before clicking Generate:

- **Image Ingredients:**
  - `Nano Banana 2.1` — fast default for characters, garments, scenes (`Thinking level`: `Low`/`Medium`/`High`).
  - `Nano Banana Pro` — best when typography, labels, or complex packaging must stay sharp.
- **Video Generation:**
  - `Veo 3.1 - Lite [Lower Priority]` — lowest/zero credit tier on ULTRA for fast motion & timing drafts (`4s`/`6s`/`8s`).
  - `Omni 1.2 Flash` — flagship for character/subject consistency (`360p` fast blocking, `720p` hero output).
  - Export tiers in Flow: `270p Animated GIF`, `720p Original size`, `1080p Upscaled`, `4K Upscaled (50 credits)`.
