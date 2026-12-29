# Product Marketing Context — Label Hunter (Etiket Uzmanı)

- **Document version:** 1.0.0
- **Last updated:** 2026-12-29
- **Primary language & market:** Türkçe (Türkiye — ileride çok dilli küresel açılıma uygun)
- **Live web / PWA URL:** `https://etiket-uzmani-572586183791.europe-west2.run.app`
- **Mobile bundle ID:** `com.labelhunter.app` (Capacitor iOS & Android)
- **Handle:** `@labelhunter`

---

## 1. Product Overview

- **One-line description:** Kıyafet etiketinin fotoğrafını çek; Tekstil Mühendisi gözüyle kumaş kalitesi puanını, terletme/tüylenme/çekme risklerini ve sade Türkçe bakım talimatlarını saniyeler içinde öğren.
- **What it does:** **Label Hunter**, kıyafetlerin bakım ve içerik etiketlerini yapay zekâ destekli Tekstil Mühendisi kriterleriyle (*Zeynep'in Analizi*) analiz eden mobil-öncelikli bir PWA ve iOS/Android uygulamasıdır. Kullanıcı bir etiketin fotoğrafını çeker; uygulama 8 kıyafet kategorisine (*Tişört/Gömlek, Kazak/Triko, Pantolon/Jean, Mont/Kaban, Spor/Aktif, İç Giyim/Pijama, Bebek/Çocuk, Diğer*) ve 24 elyaflık teknik rehbere göre kumaşın gerçek kalitesini, terletme/tüylenme/çekme risklerini çıkarır, yabancı dildeki etiketleri (EN/IT/FR/DE/ES) temiz Türkçeye çevirir ve tek dokunuşla 9:16 Instagram Story kartı olarak paylaşılabilir hale getirir.
- **Product category:** Mobil Alışveriş Yardımcısı / Kumaş & Etiket Analizi / Bilinçli Moda & Tekstil Bakım Uygulaması
- **Product type:** B2C Mobile App (iOS, Android via Capacitor) + Mobile-First PWA (Next.js)
- **Business model & pricing:** Freemium — 5 ücretsiz ilk tarama hakkı + 5 demo bonus tarama. Bulanık/okunamayan/alakasız fotoğraflarda (`is_valid_label: false`) kullanıcının hakkından düşülmez. (İleride abonelik / sınırsız tarama paketi eklenebilir.)

---

## 2. Target Audience

- **Primary audience:** Türkiye'de mağazada veya online alışveriş sonrası kıyafetinin gerçekten parasına değip değmediğini bilmek isteyen 22–45 yaş arası bilinçli tüketiciler.
- **Key segments:**
  1. **Kalite odaklı moda alıcıları:** Zara, Mango, Massimo Dutti, Mavi, LCW, Boyner vb. mağazalarda "%100 polyestere 2.500 TL vermek istemiyorum" diyenler.
  2. **Bebek & çocuk ebeveynleri:** Hassas ciltler için nefes alan pamuk/modal/bambu içeriklerini hızlıca doğrulamak isteyen anne-babalar.
  3. **Çamaşır & bakım mağdurları:** Yün kazağını çekmekten veya yeni gömleğini tüylendirmekten korkan, sembollerin ne anlama geldiğini bilmeyen kullanıcılar.
  4. **Spor & aktif giyim kullanıcıları:** Terletmeyen, nefes alan teknik kumaş arayanlar.
- **Jobs to be done (JTBD):**
  - *Satın alma anında (kabinde/reyonda):* "Bu kıyafet bu fiyata değer mi, terletir mi, 2 yıkamada tüylenir mi?"
  - *Yıkama öncesinde:* "Bu yabancı etiket ve garip semboller ne diyor, makinede kaç derecede yıkamalıyım?"
  - *Sosyal paylaşım anında:* "Bulduğum efsane kumaşı (veya rezalet polyester tuzağını) arkadaşlarımla Story'de paylaşayım."

---

## 3. Problems & Pain Points

- **Core challenge:** Kıyafet fiyatları yüksek ama mağazalardaki ürünlerin çoğu gizli polyester/akrilik karışımı; etiketler karmaşık yüzdeler, yabancı diller (İtalyanca/İngilizce/Fransızca) ve kimsenin ezbere bilmediği yıkama sembolleriyle dolu.
- **Why current solutions fall short:**
  - Genel AI sohbet botlarına fotoğraf atmak yavaş, standart puanlama sunmuyor ve tekstil mühendisliği bağlamına (ör. sporda polyester iyidir ama iç giyimde kötüdür) göre tutarlı değerlendirme yapmıyor.
  - Google Lens sadece çeviri yapıyor; "terletir mi, tüylenir mi, çekme yapar mı?" sorusuna uzman cevabı vermiyor.
- **Emotional tension:** "Yüksek para verip kazıklanma korkusu", "iki giymede tüylenen kazak pişmanlığı", "bebeğime sentetik kumaş giydirme endişesi".

---

## 4. Competitive Landscape

- **Direct competitors:** Yurt dışı odaklı İngilizce bakım sembolü tarayıcıları (örn. Laundry Lens, Care Label Scanner) — çoğunlukla sadece yıkama sembolüne odaklanır, Türkçe tekstil mühendisliği kalite puanlaması ve risk analizi sunmaz.
- **Secondary competitors:** ChatGPT / Gemini'ye manuel fotoğraf yüklemek (sürtünmeli, geçmiş arşivi yok, 9:16 paylaşım kartı yok, kategori bazlı puanlama yok).
- **Indirect competitors:** Sosyal medyadaki "kumaş uzmanı / stilist" Reels videolarını izlemek, Google'da elyafları tek tek aratmak veya mağaza çalışanına sormak.

---

## 5. Differentiation

1. **Tekstil Mühendisi Otoritesi (*Zeynep'in Analizi*):** Genel geçer AI yorumu değil; *Zeynep Sim Arslan · Tekstil Mühendisi kriterleriyle* yapılandırılmış kategori-bazlı puanlama (aynı elyaf tişörtte farklı, spor taytta farklı puan alır).
2. **Hak Korumalı Adil Tarama:** Bulanık veya etiketsiz fotoğraflarda kullanıcının ücretsiz tarama hakkı yanmaz (`is_valid_label: false`).
3. **Çok Dilli → Sade Türkçe:** İngilizce, İtalyanca, Fransızca, Almanca, İspanyolca etiketler anında anlaşılır Türkçeye çevrilir.
4. **Dahili Viral Döngü (9:16 Instagram Story Kartı):** Tek tıkla `1080×1920` estetik analiz kartı üretip paylaşma — her paylaşım organik reklam görevi görür.
5. **Çevrimdışı Kumaş & Sembol Rehberi + Tarama Arşivi:** 24 elyaflık ansiklopedik rehber ve yerel arşiv.

---

## 6. Objections & Anti-Personas

- **Top objections & answers:**
  - *"ChatGPT'ye de sorarım"* → Label Hunter kabinde 3 saniyede 8 kategoriye göre skor + terletme/tüylenme/çekme riski + arşiv + paylaşılabilir Story kartı verir; prompt yazman gerekmez.
  - *"Etiket okunmazsa hakkım boşa gider mi?"* → Hayır, okunamayan/bulanık fotoğraflarda sistem hakkını otomatik korur.
  - *"Doğruluğuna güvenebilir miyim?"* → 24 temel elyaf ve Tekstil Mühendisliği kurallarına dayalı şeffaf analiz + yasal bilgilendirme notu sunar.
- **Anti-personas:** Sadece en ucuz hızlı modayı fiyatına bakarak alıp kumaşı hiç umursamayanlar; B2B fabrika laboratuvar testi arayan endüstriyel kalite kontrol laboratuvarları.

---

## 7. Brand Identity & Voice

- **Expert Persona:** Zeynep Sim Arslan — Tekstil Mühendisi (*Zeynep'in Analizi*)
- **Visual Design Tokens:**
  - Zemin (Warm Linen): `#FAF7F2`
  - Yüzey: `#FFFFFF`
  - Ana Metin (Ink): `#171614` / İkincil: `#55524B`
  - Ana Vurgu (Forest Green): `#1D5B4C` / Açık: `#E2F2EC`
  - Enerji Vurgusu (Coral): `#D95338`
  - Denim: `#25446E`
  - Durum Renkleri: Başarı `#1E7A56`, Uyarı `#D48A1E`, Risk `#C84331`
- **Voice Attributes:**
  1. **Uzman ama samimi:** Akademik jargonla sıkmadan mühendis bilgisi verir ("Viskon nefes alır ama ıslakken naziktir, düşük devirde sık").
  2. **Net ve dürüst:** Şeker kaplamadan gerçeği söyler ("Bu fiyata %85 akrilik çok hızlı tüylenir").
  3. **Pratik ve eylem odaklı:** Kabinde karar verdiren, çamaşır makinesi başında hatayı önleyen kısa cümleler.
- **Words to use:** kumaş kalitesi, terletme riski, tüylenme, çekme, nefes alan, tekstil mühendisi gözüyle, etiketi okut, bilinçli alışveriş.
- **Words to avoid:** "mucize", "kesinlikle bozulmaz", aşırı robotik çeviri ifadeleri, gereksiz İngilizce terim yığını.

---

## 8. Customer Language (Türkçe Verbatim)

- *"Etikete bakıyorum ama %60 viskon %40 poliamid iyi mi kötü mü bilmiyorum."*
- *"Dünya kadar para verdim, iki giymede tüylendi."*
- *"Mağazada çok güzel duruyordu ama giyince hamam gibi terletti."*
- *"Üzerindeki yıkama sembolleri hiyeroglif gibi, kazak çekti."*
- *"Bebek kıyafetinde gerçekten %100 pamuk mu diye emin olmak istiyorum."*

---

## 9. Growth Loops & Goals

- **Primary goal:** Türkiye'de iOS, Android ve Web/PWA üzerinde hızlı kullanıcı edinimi ve yüksek ilk-tarama aktivasyonu.
- **Key conversion action:** İlk kıyafet etiketi taramasını tamamlamak + sonucu 9:16 Instagram Story olarak paylaşmak.
- **Built-in viral channels:**
  - Instagram Reels & TikTok ("Mağazada 3.000 TL'lik kazağın etiketini okuttum, çıkan skora bakın!" formatı)
  - Kullanıcıların paylaştığı `1080×1920` Story kartları (`@labelhunter` imzalı)
  - App Store / Google Play organik arama (ASO: *etiket okuma, kumaş analizi, yıkama sembolleri, kıyafet kalitesi*)

---

## 10. Changelog

- **v1.0.0 (2026-12-29):** Initial product marketing context auto-drafted from `etiket-uzmani` codebase (`app.config.ts`, `README.md`, `MOBILE_RELEASE_GUIDE.md`).
