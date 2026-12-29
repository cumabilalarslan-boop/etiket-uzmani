---
name: google-flow-director
description: >-
  Use this skill when the user wants to plan, script, prompt, or produce AI videos,
  social reels, product ads, or cinematic storyboards with Google Flow (flow.google.com),
  Veo 3.1, Gemini Omni 1.2 Flash, or Nano Banana — or wants to turn an app/product
  marketing concept into ready-to-paste Google Flow prompts and optionally render
  the clips directly inside Antigravity using Gemini API (Omni/Veo/Imagen), InVideo, or Canva.
---

# Google Flow Director

Turn any app feature, marketing angle, ad hook, or story idea into a production-ready **Google Flow** (`https://flow.google.com`) storyboard with consistent `@handle` Ingredients, cinematic `Omni 1.2 Flash` / `Veo 3.1` prompts, and native audio cues — and optionally execute direct rendering inside Antigravity Remote.

## Step 0: Check Product Context First

Before designing shots, check if `.agents/product-marketing.md` exists in the active workspace.
- If it exists, read it first to align brand colors, visual aesthetic, target audience, language (e.g., Turkish), persona/voice, and core hooks.
- Never invent product claims, prices, or UI features that contradict the codebase or `.agents/product-marketing.md`.

## Step 1: Choose Execution Mode

Determine which mode fits the user's request (or combine both):

1. **Google Flow Studio Mode (`flow.google.com` — default when user says "Flow'da yapacağım" / "prompt yaz" / "storyboard çıkar"):**
   - Produce a copy-paste-ready `storyboard.md` structured for Google Flow's exact workflow:
     - **Ingredients** (`Characters`, `Images`, `Uploads`, `Voices`) with `@handle` slugs and `Nano Banana 2.1` generation prompts
     - **Video Shots** (`Ingredients` or `Frames` Start/End slots) for `Omni 1.2 Flash` or `Veo 3.1`
     - **SceneBuilder** instructions (`Add to scene`, `Save frame`, `Extend`, inline edit)
     - **Credit-tier plan** (zero/low-cost draft vs. final 720p/1080p render)
   - Note for Antigravity Remote: Interactive `flow.google.com` login/reCAPTCHA cannot be automated inside the remote cloud browser. Users can paste prompts directly into `flow.google.com`, switch to **Mode 2** below to render directly in Antigravity, or install `WeZZard/antigravity-flow` on Desktop Antigravity (`agy plugin install https://github.com/WeZZard/antigravity-flow`).

2. **Antigravity Direct Production Mode (when user asks to actually generate/render the video or ad right now):**
   - **Keyframes & Product Stills:** Use `generate_image` or `gemini-api-cli` (Imagen / Nano Banana via `$GEMINI_API_KEY`).
   - **Generative Video Clips & Transitions:** Load `gemini-omni-flash-api` (`gemini-omni-1.2-flash` via official `google-genai` SDK) or `gemini-api-cli` (Veo).
   - **Full Ad/Reel Assembly (Edit, Captions, Voiceover, Music, 9:16 Export):** Load `invideo` (`invideo-generate`, `invideo-timeline`) to place clips on an editable timeline with captions, audio ducking, and final MP4 export.
   - **Companion Social Visuals / Thumbnails / Story Cards:** Load `canva-agent-guide` / `canva-product-ad` / `canva-instagram-post`.

## Step 2: Gather Brief Parameters

Confirm or infer sensible defaults for:
- **Goal & Channel:** e.g., `9:16` Instagram Reels / TikTok / YouTube Shorts ad (`15s`–`30s`), or `16:9` product demo / launch film.
- **Language & Voice:** Spoken dialogue language, on-screen text language, and accent/tone.
- **Ingredients to Keep Consistent:** Main character (`@host`), app phone screen (`@app_screen`), product/clothing item (`@hero_garment`), or environment (`@boutique_store`).
- **Model Tier Strategy:**
  - *Draft / Blocking:* `Veo 3.1 - Lite [Lower Priority]` (`0` credits on ULTRA) or `Omni 1.2 Flash` (`360p`).
  - *Final Hero Video:* `Omni 1.2 Flash` (`720p`, `8s`, best character/scene consistency) or `Veo 3.1 - Quality`.
  - *Image Ingredients:* `Nano Banana 2.1` (default) or `Nano Banana Pro` (for crisp UI/typography).

## Step 3: Load Reference Guides When Needed

- Read [references/veo-prompt-guide.md](./references/veo-prompt-guide.md) before writing cinematic prompts, camera choreography, or native audio cues.
- Read [references/mobile-app-ad-blueprints.md](./references/mobile-app-ad-blueprints.md) when building 9:16 performance ads, UGC hooks, or app launch reels.

## Step 4: Output `storyboard.md`

Always deliver a clean, structured storyboard so every prompt can be pasted directly into Google Flow or executed shot-by-shot:

```markdown
# Google Flow Production Plan: <Title>

- **Channel & Aspect Ratio:** 9:16 (Reels / TikTok / Shorts) | 16:9 (YouTube / Web)
- **Target Duration:** 15s–24s (3–4 shots)
- **Video Model:** Omni 1.2 Flash (720p final / 360p draft) or Veo 3.1 - Lite
- **Image Ingredient Model:** Nano Banana 2.1 (Thinking: Medium)
- **Hook Angle:** <1-line marketing hook>

## 1. Ingredients (Create / Upload in Flow First)

| Handle | Category | Source | Nano Banana 2.1 Prompt / Local Asset |
| :--- | :--- | :--- | :--- |
| `@host` | Characters | generate / upload | Neutral lighting, clean background portrait... |
| `@app_ui` | Uploads | upload | Real screenshot of app result screen |

## 2. Shot List (Copy-Paste into Google Flow)

### S01 — Hook (0s–4s)
- **Flow Mode:** `Video -> Ingredients` (or `Video -> Frames`)
- **Ingredients / Frames:** `@host`, `@garment`
- **Model & Settings:** `Omni 1.2 Flash`, `9:16`, `720p`, `4s`–`6s`, `x2`
- **Flow Prompt (EN — optimal for Veo/Omni adherence):**
  > [6-part formula: Framing/Lens + @Ingredients + Concrete Action + Setting + Lighting/Color + Explicit Camera Movement]
- **Native Audio / Dialogue:**
  > Ambient: ... | SFX: ... | Dialogue (TR/EN): "..."
- **On-Screen Overlay (Post / InVideo / Canva):**
  > "..."
- **SceneBuilder Step:** `Add to scene` -> `Save frame` (use as `Start` frame for S02) or `Cut`
```

## Prompt Language Rule

- Write the **visual/camera/lighting prompt in English** (highest physics and prompt adherence in Veo 3.1 / Omni 1.2 Flash), while keeping **spoken dialogue** and **on-screen text overlays** in the user's target language (e.g., natural Turkish with explicit pronunciation/tone cues).
- Because Google Flow has **no separate Camera Control dropdown**, always write one deliberate camera movement directly inside the prompt text.
- Limit each shot to **1–3 Ingredients** (`@handles`) and **1–2 actions** per 4–8 second clip to avoid morphing artifacts.
