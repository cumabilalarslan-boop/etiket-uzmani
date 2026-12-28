# EtiketUzmanı — Tekstil Mühendisi Gözüyle Kıyafet Etiketi Analizi

Kıyafet bakım ve içerik etiketlerinin fotoğrafını çekerek kumaş içeriğini, ürün kategorisine göre kalite puanını, terletme/tüylenme/çekme risklerini ve sade Türkçe yıkama talimatlarını çıkaran mobil-öncelikli PWA uygulaması.

## Özellikler
- **Bağlam Duyarlı AI Analizi:** 8 farklı ürün kategorisi (*Tişört/Gömlek, Kazak/Triko, Pantolon/Jean, Mont/Kaban, Spor/Aktif, İç Giyim/Pijama, Bebek/Çocuk, Diğer*) için Tekstil Mühendisi sistem kurallarıyla puanlama.
- **İstemci Tarafı Görsel Sıkıştırma:** Gönderim öncesi Canvas ile `max 1200px`, JPEG `0.8` optimizasyon ve geçmiş için `320px` thumbnail üretimi.
- **Hak Korumalı Kenar Durum Yönetimi:** Bulanık, okunamayan veya alakasız fotoğraflarda `is_valid_label: false` döner ve ücretsiz tarama hakkından düşülmez.
- **Çok Dilli Etiket Desteği:** İngilizce, İtalyanca, Fransızca, Almanca, İspanyolca ve çok dilli etiketler her zaman temiz Türkçeye çevrilir.
- **9:16 Instagram Story Paylaşımı:** `html-to-image` ile `1080×1920` HD dikey Story kartı üretimi, mobilde yerel `navigator.share` menüsü, masaüstünde anında PNG indirme.
- **Tarama Geçmişi, Favoriler & Kumaş Rehberi:** IndexedDB tabanlı (Supabase/Firebase'e tek adaptörle taşınabilir `IStorageService`) yerel arşiv ve çevrimdışı kumaş/sembol rehberi.

## Hızlı Kurulum

```bash
cd etiket-uzmani
npm install
cp .env.local.example .env.local
```

`.env.local` dosyasına Google AI Studio'dan aldığınız `GEMINI_API_KEY` değerini girin:

```env
GEMINI_API_KEY=your_real_api_key
```

Ardından geliştirme sunucusunu başlatın:

```bash
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açın.

## Özelleştirme & Ölçekleme Notları
- **Marka Adı & Model Değişikliği:** Uygulama adı (`EtiketUzmanı`), ücretsiz hak sayısı (`5`), sıkıştırma ayarları ve varsayılan Gemini modeli (`gemini-helium`) tek dosyadan yönetilir: `src/config/app.config.ts`.
- **Supabase / Firebase Geçişi:** `src/services/storage/storageInterface.ts` arayüzünü uygulayan yeni bir adaptör yazıp `src/services/storage/storageService.ts` içindeki `new IndexedDbStorageAdapter()` satırını değiştirmeniz yeterlidir.
- **Capacitor (iOS / Android Mağaza Paketleme):**
  1. `next.config.ts` içinde `images.unoptimized: true` halihazırda etkindir.
  2. API çağrıları `APP_CONFIG.apiBaseUrl` (`NEXT_PUBLIC_API_BASE_URL`) üzerinden yönlendirildiği için Next.js API Route'unu bir sunucuda barındırıp istemciyi Capacitor ile paketleyebilirsiniz.
  3. Tüm üst/alt barlar `env(safe-area-inset-top)` ve `env(safe-area-inset-bottom)` uyumludur.
