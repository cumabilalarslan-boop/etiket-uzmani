# Label Hunter — Marketing Skills & Google Flow Kullanım Rehberi

Bu repodaki `.agents/` klasörü, **Label Hunter (Etiket Uzmanı)** uygulamasının pazarlama, lansman, ASO, sosyal medya ve AI video üretimi süreçlerini hızlandırmak için kurulmuştur. Antigravity, Claude Code, Cursor, Codex ve Windsurf gibi Agent Skills uyumlu tüm ajanlar bu klasörü otomatik olarak tanır.

---

## Klasör Yapısı

- `.agents/product-marketing.md`: Label Hunter'ın konumlandırması, hedef kitlesi, marka renkleri (`#FAF7F2`, `#1D5B4C`, `#D95338`), *Zeynep'in Analizi* uzman sesi ve rakipleri. Tüm pazarlama skill'leri ilk önce bu dosyayı okur; böylece her sohbette uygulamayı baştan anlatman gerekmez.
- `.agents/skills/`:
  - **21 Pazarlama Skill'i** (`coreyhaines31/marketingskills`, MIT lisanslı): `aso`, `launch`, `social`, `ad-creative`, `ads`, `video`, `image`, `copywriting`, `copy-editing`, `cro`, `onboarding`, `paywalls`, `referrals`, `influencer-marketing`, `marketing-plan`, `marketing-ideas`, `marketing-psychology`, `product-marketing`, `content-strategy`, `seo-audit`, `ai-seo`.
  - **`google-flow-director`**: Google Flow (`flow.google.com`) + Veo 3.1 / Omni 1.2 Flash / Nano Banana 2.1 için sinematik storyboard & prompt yönetmeni + Antigravity içinde Gemini API / InVideo / Canva ile doğrudan üretim köprüsü.

---

## Hemen Kullanabileceğin Örnek Komutlar

- **App Store & Google Play (ASO):**
  > "Label Hunter için App Store ve Google Play başlık, alt başlık, anahtar kelime ve ekran görüntüsü metinlerini ASO skill'iyle hazırla."
- **Instagram Reels / TikTok & Google Flow Video:**
  > "google-flow-director ile mağazada pahalı polyester kazak tuzağını gösteren 15 saniyelik 9:16 viral Reels storyboard'u ve Flow/Veo 3.1 promptları yaz."
- **Doğrudan Video / Görsel Üretimi (Antigravity Remote):**
  > "Bu storyboard'u Gemini Omni / InVideo ile doğrudan 9:16 reklam videosu olarak üret."
- **Meta / TikTok Reklam Kreatifleri:**
  > "ad-creative skill'iyle Label Hunter için 10 farklı hook, başlık ve birincil reklam metni çıkar."
- **Lansman Planı:**
  > "launch ve marketing-plan skill'lerini kullanarak Label Hunter için 30 günlük Türkiye lansman planı oluştur."

---

## Masaüstü Antigravity'de Doğrudan `flow.google.com` Otomasyonu (Opsiyonel)

Antigravity Remote bulut tarayıcısında Google hesap girişi ve reCAPTCHA yapılamadığı için doğrudan `flow.google.com` tıklama otomasyonu desteklenmez (bunun yerine Antigravity Remote'da `google-flow-director` + `GEMINI_API_KEY` / InVideo / Canva kullanılır veya üretilen promptlar `flow.google.com`'a yapıştırılır).

Eğer kendi bilgisayarında **Antigravity Desktop / CLI** kullanıyorsan ve açık Chrome/tarayıcı oturumunla `flow.google.com`'u otomatik kontrol etmek istersen açık kaynaklı `WeZZard/antigravity-flow` eklentisini kurabilirsin:

```bash
agy plugin install https://github.com/WeZZard/antigravity-flow
```

Kaynaklar:
- Marketing Skills: https://github.com/coreyhaines31/marketingskills (MIT License)
- Desktop Flow Plugin: https://github.com/WeZZard/antigravity-flow
