# Label Hunter — iOS & Android Mağaza Yayın Rehberi (Capacitor)

Bu projede **Capacitor** ile `android/` ve `ios/` native uygulama klasörleri hazır olarak oluşturulmuştur. Uygulama `capacitor.config.ts` üzerinden canlı **Cloud Run** sunucumuza (`https://etiket-uzmani-572586183791.europe-west2.run.app`) bağlanır; böylece web'de yaptığınız her güncelleme mağaza onayı beklemeden anında mobil uygulamalara yansır.

---

## 1. Android (Google Play Store & APK)

Gerekli araç: **Android Studio** (Windows veya Mac — ücretsiz).

1. Projeyi bilgisayarınızda açın ve bağımlılıkları yükleyin:
   ```bash
   npm install
   npx cap sync android
   ```
2. Android projesini açın:
   ```bash
   npx cap open android
   ```
3. Android Studio içinde:
   - Telefonunuzda hemen test için: **Build → Build Bundle(s) / APK(s) → Build APK(s)**
   - Google Play Store'a yüklemek için: **Build → Generate Signed Bundle / APK → Android App Bundle (.aab)**
4. `android/app/src/main/AndroidManifest.xml` içinde `CAMERA` ve `INTERNET` izinleri hazırdır.

---

## 2. iOS (Apple App Store & TestFlight)

Gerekli araç: **macOS + Xcode** (veya Mac yoksa bulut derleme: Codemagic / GitHub Actions macOS runner).

1. Projeyi Mac'te açın ve senkronize edin:
   ```bash
   npm install
   npx cap sync ios
   ```
2. Xcode projesini açın:
   ```bash
   npx cap open ios
   ```
3. Xcode içinde:
   - **Signing & Capabilities** sekmesinden Apple Developer hesabınızı (Team) seçin (`Bundle Identifier: com.labelhunter.app`).
   - TestFlight / App Store için üst menüden **Product → Archive → Distribute App**.
4. `ios/App/App/Info.plist` içinde Türkçe kamera ve galeri izin açıklamaları (`NSCameraUsageDescription`, `NSPhotoLibraryUsageDescription`) hazırdır.

---

## 3. Mağaza Öncesi Kontrol Listesi
- [ ] **Sunucu Gemini API Anahtarı:** Son kullanıcıların anahtar girmemesi için Google Cloud projesinde Secret Manager üzerinden `GEMINI_API_KEY` bağlayın.
- [ ] **Özel Alan Adı:** İsterseniz ücretsiz `<alt-alan>.cloud.run` adresini bağlayıp `capacitor.config.ts` içindeki `server.url` değerini güncelleyin (`npx cap sync`).
- [ ] **App Store / Play Store İkonları:** `public/icons/icon.svg` dosyasını 1024×1024 PNG'ye dönüştürüp `npx @capacitor/assets generate` ile tüm iOS/Android ikon boyutlarını otomatik üretebilirsiniz.
