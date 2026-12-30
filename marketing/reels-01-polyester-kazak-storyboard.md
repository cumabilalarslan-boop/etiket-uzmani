# Google Flow Production Plan: "3.000 TL'lik Polyester Kazak Tuzağı" (15s 9:16 Reels Ad)

- **Uygulama:** Label Hunter (`@labelhunter`)
- **Format & Oran:** `9:16` Dikey Video (Instagram Reels, TikTok, YouTube Shorts, Meta Ads)
- **Toplam Süre:** `15 saniye` (4 akıcı sahne — kayıp korkusu + anlık çözüm + CTA)
- **Önerilen Google Flow Video Modeli:**
  - *Hızlı taslak / zamanlama testi:* `Veo 3.1 - Lite [Lower Priority]` (ULTRA'da 0 kredi, `4s` / `6s`)
  - *Final hero üretim:* `Omni 1.2 Flash` (`720p` / `1080p`, en yüksek karakter & ürün tutarlılığı) veya `Veo 3.1 - Quality`
- **Görsel Ingredient Modeli:** `Nano Banana 2.1` (`Thinking: Medium`) veya `Nano Banana Pro` (etiket metinleri için)
- **Pazarlama Kancası (Hook):** *"3.000 TL'lik kazağı almadan önce 3 saniyede bunu kontrol et!"*
- **Marka Paleti:** Zemin `#FAF7F2` (Warm Linen), Vurgu `#1D5B4C` (Forest Green), Risk Vurgusu `#D95338` (Coral)

---

## 1. Ingredients (Önce Google Flow'da Oluştur / Yükle)

| Handle | Flow Kategorisi | Kaynak | Nano Banana 2.1 / Pro Promptu veya Yerel Dosya |
| :--- | :--- | :--- | :--- |
| `@shopper` | `Characters` | `generate` (`Nano Banana 2.1`, `9:16`) | Natural candid portrait of a stylish 28-year-old Turkish woman in a neutral beige trench coat, warm approachable expression, soft even boutique daylight, clean minimal cream background, photorealistic 35mm photography, no text overlays |
| `@price_sweater` | `Images` | `generate` (`Nano Banana Pro`, `9:16`) | Close-up product photo of a trendy oversized cream knit sweater on a wooden hanger with a minimalist paper price tag clearly reading "2.999 TL" and a white satin inside care label peeking out, bright natural retail lighting, clean neutral background, sharp textile texture |
| `@app_logo` | `Uploads` | `upload` | `public/icons/icon-512.png` (gerçek Label Hunter uygulama ikonu) |
| `@result_ui` | `Uploads` | `upload` | Gerçek Label Hunter uygulama analiz ekranı görüntüsü (post-prodüksiyonda / InVideo'da jilet gibi net ekran bindirmesi için) |

> **Tutarlılık Notu:** Her sahnede en fazla 1–3 `@handle` kullanın. AI video modelleri yoğun Türkçe arayüz metinlerini bozabileceğinden, gerçek ekran görüntüsünü Flow'da `Frames` referansı olarak kullanabilir veya InVideo/CapCut'ta telefon ekranına temiz şekilde bindirebilirsiniz.

---

## 2. Sahne Listesi (Google Flow'a Birebir Kopyala-Yapıştır)

> **Not:** Güncel Google Flow arayüzünde ayrı bir Camera Control menüsü yoktur; kamera hareketleri her promptun içine doğrudan yazılmıştır. Görsel tutarlılık için görsel promptlar **İngilizce**, konuşma ve ekran yazıları **doğal Türkçe** hazırlanmıştır.

### S01 — Pattern-Interrupt Hook (0s–4s)
- **Flow Modu:** `Video -> Ingredients`
- **Ingredients:** `@shopper`, `@price_sweater`
- **Model & Ayarlar:** `Veo 3.1` (`4s`, `9:16`) veya `Omni 1.2 Flash` (`720p`, `4s`, `x2`)
- **Flow Prompt (EN):**
  > Vertical 9:16 handheld UGC medium close-up, 35mm smartphone lens, shallow depth of field. In a bright, modern high-street fashion boutique in Istanbul, @shopper reaches for the chunky cream knit sweater @price_sweater on a wooden rack, flips the paper price tag showing "2.999 TL" toward the camera with a raised eyebrow, then immediately turns the sweater hem inside out to inspect the white satin garment care label. Soft warm overhead boutique spotlights mixed with daylight, clean cream and forest-green accents in the soft-focus background. Natural handheld POV tilt-down following her hands from the price tag to the inside fabric label.
- **Native Audio / Türkçe Diyalog:**
  > Ambient: Quiet upscale clothing boutique ambience, faint soft retail hum. SFX: Crisp rustle of knit fabric and stiff paper price tag. Dialogue (TR — @shopper, natural energetic Turkish): *"Üç bin liralık kazağı almadan önce şu etikete bak!"*
- **Ekran Yazısı (Safe Zone — Orta Üst):**
  > `3.000 TL'lik kazağı almadan önce DUR!`
- **SceneBuilder Adımı:** `Add to scene` → Son net kareden `Save frame` al ve S02 için `Start` karesi yap.

---

### S02 — Etiket Tarama Anı (4s–8s)
- **Flow Modu:** `Video -> Frames` (`Start` = S01 `Save frame`) + `Ingredients`: `@shopper`
- **Model & Ayarlar:** `Omni 1.2 Flash` (`720p`, `4s`, `x2`) veya `Veo 3.1` (`4s`, `9:16`)
- **Flow Prompt (EN):**
  > Vertical 9:16 over-the-shoulder close-up, 35mm lens, crisp natural daylight. @shopper holds her modern smartphone with one hand and smoothly scans the white inside care label of the cream knit sweater with the phone camera; a clean emerald-green (#1D5B4C) scanning reticle sweeps briefly across the fabric tag showing "85% POLYESTER 15% ACRYLIC". Soft blurred boutique clothing racks in the background, warm cream lighting. Smooth subtle handheld push-in toward the phone screen and garment label.
- **Native Audio / Türkçe Diyalog:**
  > Ambient: Subtle quiet boutique room tone. SFX: Soft modern camera shutter click followed by a gentle clean UI scan chime. Dialogue (TR — @shopper, fast curious tone): *"Label Hunter ile 3 saniyede okuttum..."*
- **Ekran Yazısı (Safe Zone):**
  > `Etiketi okut → Tekstil Mühendisi analizi`
- **SceneBuilder Adımı:** `Add to scene` → `Cut` ile S03'e geç.

---

### S03 — Polyester Tuzağı & Risk Ortaya Çıkışı (8s–12s)
- **Flow Modu:** `Video -> Ingredients`
- **Ingredients:** `@shopper`, `@price_sweater`
- **Model & Ayarlar:** `Omni 1.2 Flash` (`720p`, `4s`, `x2`) veya `Veo 3.1` (`4s`, `9:16`)
- **Flow Prompt (EN):**
  > Vertical 9:16 macro detail cut transitioning to a medium close-up reaction, 50mm lens, shallow depth of field. First a crisp macro shot of the synthetic acrylic-polyester yarn fibers glistening slightly under warm boutique light, then cutting smoothly to @shopper glancing at her phone screen with an amused, knowing "caught it!" smile as she shakes her head gently and puts the synthetic cream sweater back onto the rack. Warm neutral store palette with soft coral (#D95338) warning reflection accent. Quick rack focus from fuzzy synthetic fibers to @shopper's relieved expression.
- **Native Audio / Türkçe Diyalog:**
  > Ambient: Soft boutique background. SFX: Crisp subtle warning tone followed by wooden hanger sliding smoothly back onto metal rail. Dialogue (TR — @shopper, amused relieved tone): *"...%85 polyester çıktı! Terletme ve tüylenme riski yüksek."*
- **Ekran Yazısı (Safe Zone — Mercan Risk Kartı):**
  > `⚠️ %85 Polyester · Yüksek Terletme & Tüylenme Riski`
- **SceneBuilder Adımı:** `Add to scene` → `Cut` ile S04'e geç.

---

### S04 — Doğru Seçim & Marka Finali / CTA (12s–15s)
- **Flow Modu:** `Video -> Ingredients`
- **Ingredients:** `@shopper`, `@app_logo`
- **Model & Ayarlar:** `Omni 1.2 Flash` (`720p`, `4s` — son 3s kullanılacak) veya `Veo 3.1` (`4s`, `9:16`)
- **Flow Prompt (EN):**
  > Vertical 9:16 clean commercial lifestyle closing shot, 35mm lens, soft golden daylight. @shopper happily picks up a soft breathable natural cotton-wool sage-green knit sweater from the next rack, then the frame transitions smoothly onto a minimalist warm linen (#FAF7F2) studio end card featuring the @app_logo icon centered neatly with calm forest-green (#1D5B4C) editorial aesthetic and subtle textile weave texture in the background. Slow confident dolly-out settling cleanly onto the centered brand end card.
- **Native Audio / Türkçe Diyalog:**
  > Ambient: Light upbeat minimal acoustic/electronic commercial beat resolving with a warm crisp chime. Dialogue (TR — @shopper, confident friendly CTA): *"Paranı çöpe atma, Label Hunter'ı ücretsiz dene!"*
- **Ekran Yazısı (Safe Zone — End Card):**
  > **Label Hunter**  
  > `Tekstil Mühendisi Gözüyle Kıyafet Analizi`  
  > `İlk 5 Tarama Ücretsiz · @labelhunter`
- **SceneBuilder Adımı:** `Add to scene` → `Download media` (`1080p Upscaled` önerilir; 4K 50 kredi harcar, Reels için 1080p idealdir).

---

## 3. Tek Seferlik 15s Birleşik Prompt (Gemini Omni 1.2 Flash Doğrudan Üretim İçin)

Aşağıdaki zaman kodlu tek prompt, doğrudan `gemini-omni-1.2-flash` (`--duration 15 --aspect-ratio 9:16 --resolution 720p`) üzerinden tek seferde 15 saniyelik reklam videosu üretmek için optimize edilmiştir:

```text
Vertical 9:16 authentic Turkish UGC-style commercial reel for mobile app "Label Hunter", shot on 35mm smartphone lens with warm natural boutique daylight and crisp editorial color grading (warm linen #FAF7F2, forest green #1D5B4C, coral #D95338).

[0-4s] Handheld medium close-up in a bright modern clothing boutique: a stylish 28-year-old Turkish woman in a beige trench coat reaches for a chunky cream knit sweater on a wooden rack, flips the paper price tag reading "2.999 TL" toward the camera with a surprised raised eyebrow, then flips the sweater hem inside out to show the white satin care label.
[4-8s] Over-the-shoulder close-up: she holds up her smartphone to scan the white garment care label reading "85% POLYESTER 15% ACRYLIC"; a sleek emerald-green scanning line sweeps cleanly across the tag on the phone screen with a soft shutter click.
[8-12s] Macro close-up of synthetic knit fibers followed by her knowing smile as she checks the red warning badge on her phone screen, shakes her head playfully, and hangs the synthetic sweater back on the rack.
[12-15s] She happily chooses a natural sage-green cotton-wool sweater, transitioning smoothly into a clean warm-linen (#FAF7F2) end card featuring the app icon from the reference image centered above clean dark forest-green text "Label Hunter" and subtle subtitle "İlk 5 Tarama Ücretsiz".

Audio: Authentic bright boutique room ambience, fabric rustle, crisp camera shutter chime, light upbeat modern minimal commercial beat, and natural energetic Turkish female voiceover matching each beat: "Üç bin liralık kazağı almadan önce etikete bak! Label Hunter ile üç saniyede okuttum, yüzde seksen beş polyester çıktı! Paranı çöpe atma, Label Hunter'ı ücretsiz dene!"
```
