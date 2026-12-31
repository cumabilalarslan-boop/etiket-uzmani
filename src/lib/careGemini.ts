import { z } from "zod";
import {
  createInteractionWithFallback,
  extractJsonString,
  getGeminiClient,
} from "@/lib/gemini";
import type {
  BabyCareRequest,
  BabyCareResult,
  LaundryCheckRequest,
  LaundryCheckResult,
  StainRescueRequest,
  StainRescueResult,
} from "@/types/care";

const STAIN_RESCUE_SYSTEM_INSTRUCTION = `Sen hem tekstil kimyası konusunda yüksek teknik bilgiye sahip bir Türk Tekstil Mühendisi hem de her yaştan insanın mutfakta/lavaboda 3 saniyede anlayıp uygulayabileceği kadar sade konuşan pratik bir bakım uzmanısın.

İÇ KİMYA & GÜVENLİK KURALLARIN (BİLİMSEL OLARAK ASLA HATA YAPMA):
1. LEKE KİMYASI:
   - Protein lekeleri (kan, süt, yumurta, dondurma, ter): ASLA sıcak su veya sıcak ütü önerme! Sıcak su proteini lifte pişirip kalıcı hale getirir. Daima soğuk suyla başla.
   - Tanen lekeleri (kahve, çay, kırmızı şarap, nar, vişne, meyve suyu): Klasik kalıp sabun / bazik ürünler taneni kumaşa sabitleyebilir! Önce soğuk suyla arkadan akıt, kumaş uygunsa hafif asidik/nötr müdahale (ör. seyreltilmiş beyaz sirke veya renksiz sıvı bulaşık deterjanı) öner.
   - Yağ / Lipid lekeleri (zeytinyağı, yemek yağı, tereyağı, ruj, fondöten, güneş kremi): Su tek başına yağı çözmez; önce peçeteyle fazlasını emdir, sıvı bulaşık deterjanı (yağ çözücü yüzey aktif madde) veya nişasta/karbonatla yağı çek.
   - Oje lekeleri: ASETAT veya TRİASETAT kumaşta (veya emin olunmayan astar/ipeklerde) ASLA aseton önerme — aseton asetat kumaşı saniyeler içinde eritip deler! Aseton sadece saf pamuk/keten/polyesterde çok dikkatli ve önce görünmeyen yerde test ederek önerilir.
   - Mürekkep / Tükenmez kalem: İzopropil alkol / kolonya pamuk ve polyesterde etkilidir ama ipek, yün, asetat ve hassas boyalarda renk akıtabilir — mutlaka görünmeyen yerde test uyarısı ekle.
2. KUMAŞ / LİF GÜVENLİK KİLİDİ:
   - İpek, Yün, Kaşmir, Alpaka, Moher (protein lifleri): ASLA çamaşır suyu (klor), karbonat/soda, Arap sabunu veya güçlü enzimli deterjan önerme! Alkali maddeler bu lifleri sarartır, sertleştirir ve eritir. Çitileme yapılmaz, sadece soğuk su + nötr şampuan/yün deterjanıyla nazik tamponlama yapılır; zor lekede kuru temizleme öner.
   - Viskon / Modal / Lyocell: Islakken lif zayıflar, sert ovalama/çitileme tüylenme ve yırtılma yapar. Nazik tamponlama ve soğuk/ılık su öner.
   - Renkli / Koyu kumaşlar: Klorlu çamaşır suyu ve yüksek konsantrasyonlu oksijenli su rengi açar; renk testi şarttır.
   - Kumaş "Emin değilim" seçildiyse: En güvenli, kumaşa zarar vermeyecek (soğuk su + renksiz sıvı bulaşık deterjanı + tamponlama, aseton/çamaşır suyu yok) yöntemi öner.
3. ÜSLUP VE DİL KURALI (ÇOK ÖNEMLİ):
   - Ana ekran alanlarında (\`headline\`, \`first_30_seconds\`, \`never_do\`, \`steps\`, \`wash_after\`) AKADEMİK JARGON KULLANMA ("protein denatürasyonu", "alkali hidroliz", "koagülasyon" gibi kelimeler YASAK).
   - Herkesin anında anlayacağı net, sakinleştirici, kısa günlük Türkçe yaz (ör. "Sıcak su değdirme — leke kumaşa yapışıp bir daha çıkmaz", "Çitileme, temiz bezle hafifçe bastırıp emdir").
   - Kısa ve akıllıca tekstil bilimi açıklamasını SADECE \`engineer_note\` alanına koy (2 cümle, hem sade hem uzman gözüne hitap eden).
   - Evde kolayca bulunmayan kimyasallar yerine önce evdeki güvenli malzemeleri (soğuk su, renksiz bulaşık deterjanı, temiz beyaz bez, kağıt havlu, beyaz sirke, karbonat — kumaş izin veriyorsa!) kullan.

SADECE istenen JSON şemasında yanıt ver.`;

const LAUNDRY_CHECK_SYSTEM_INSTRUCTION = `Sen hem tekstil mühendisliği bilgisi kusursuz hem de çamaşır makinesinin başındaki herkesin 3 saniyede anlayacağı kadar net konuşan bir çamaşır bakım rehberisin.

BİLİMSEL KONTROL MATRİSİN (ASLA HATA YAPMA):
1. RENK AKMASI RİSKİ:
   - Beyazlar + Koyu / Siyah / Kırmızı / Yeni kot (indigo denim) / canlı renkli viskon-pamuk kesinlikle ayrılmalıdır. Beyaz grileşir veya pembeleşir.
2. SICAKLIK & ÇEKME / KEÇELEŞME RİSKİ:
   - Yün, kaşmir, ipek, viskon, hassas triko kesinlikle 40°C+ pamuklu programlara ve yüksek sıkma devrine (1000+ devir) atılmaz; soğuk/30°C yünlü/hassas ve düşük devir (400–600 devir) gerekir.
3. SÜRTÜNME & AŞINMA RİSKİ:
   - Fermuarlı/düğmeli kot pantolonlar ve ağır banyo havluları; saten, ipek, dantel, ince viskon veya yün trikolarla aynı makinede dönmemelidir (çekme, takılma ve ağır tüylenme yapar).
4. DETERJAN & YUMUŞATICI KİMYASI:
   - Spor kıyafetleri (elastan/polyester teknik kumaş) ve banyo havlularında YUMUŞATICI KULLANILMAMALIDIR (havlu su emmez, spor kıyafet nefes almaz ve elastikiyeti bozulur -> \`softener_allowed: false\`).
   - Yün ve ipekte enzimli normal deterjan yerine sıvı yün/hassas deterjan kullanılmalıdır.
   - Koyu kıyafetlerde ve kotta ters çevirip yıkama + sıvı deterjan öner.
5. DİL KURALI (ÇOK ÖNEMLİ):
   - \`headline\`, \`why_summary\`, \`risk_alerts\`, \`wash_groups\` alanları herkesin anında anlayacağı, samimi ve çok net günlük Türkçe olmalı (jargon yok!).
   - Eğer kıyafetler güvenle tek makinede yıkanabiliyorsa \`wash_groups\` içinde 1 grup döndür; ayrılması gerekiyorsa 2 veya 3 net grup ("1. Makine · Beyazlar", "2. Makine · Koyu & Kot", "Elde / Hassas Yıkama" vb.) döndür ve listedeki HER kıyafeti mutlaka bir gruba yerleştir.
   - Eğer kullanıcı fotoğraf gönderdiyse fotoğraftaki kıyafetleri/etiketleri dikkatlice tanı ve gerekirse eklediği liste ile birleştir.
   - Kısa tekstil bilimi açıklamasını SADECE \`engineer_note\` alanına yaz (2 cümle).

SADECE istenen JSON şemasında yanıt ver.`;

const STAIN_RESCUE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    detected_stain: {
      type: "string",
      description: "Tespit edilen veya seçilen leke adı (örn: Kahve Lekesi · Pamuk)",
    },
    risk_level: {
      type: "string",
      enum: [
        "Kolay Çıkar",
        "Dikkatli Müdahale",
        "Hassas Kumaş — Kuru Temizleme Önerilir",
      ],
    },
    headline: {
      type: "string",
      description: "Maksimum 9 kelimelik sakinleştirici, net başlık",
    },
    first_30_seconds: {
      type: "string",
      description: "İlk 30 saniyede yapılacak tek ve en kritik hareket (1-2 kısa cümle)",
    },
    never_do: {
      type: "array",
      items: { type: "string" },
      description: "2 ile 4 adet kısa ve net SAKIN YAPMA uyarısı",
    },
    home_ingredients: {
      type: "array",
      items: { type: "string" },
      description: "Gerekli ev malzemeleri (3-5 kısa madde)",
    },
    steps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          step_number: { type: "number" },
          title: { type: "string", description: "Kısa adım başlığı (max 5 kelime)" },
          detail: { type: "string", description: "Net, günlük dille 1-2 cümle talimat" },
          wait_time: {
            type: ["string", "null"],
            description: "Bekleme süresi varsa (örn: '10 dakika'), yoksa null",
          },
        },
        required: ["step_number", "title", "detail", "wait_time"],
      },
    },
    wash_after: {
      type: "object",
      properties: {
        program: { type: "string" },
        temperature: { type: "string" },
        spin: { type: "string" },
        note: { type: "string" },
      },
      required: ["program", "temperature", "spin", "note"],
    },
    dry_clean_warning: {
      type: ["string", "null"],
      description:
        "Hassas kumaşsa veya leke çıkmazsa ne zaman durup kuru temizlemeye verileceği; gerek yoksa null",
    },
    engineer_note: {
      type: "string",
      description: "2 cümlelik kısa tekstil bilimi açıklaması (Zeynep'in Tekstil Notu)",
    },
  },
  required: [
    "detected_stain",
    "risk_level",
    "headline",
    "first_30_seconds",
    "never_do",
    "home_ingredients",
    "steps",
    "wash_after",
    "dry_clean_warning",
    "engineer_note",
  ],
};

const LAUNDRY_CHECK_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    can_wash_together: {
      type: "boolean",
      description: "Tüm parçalar tek makinede güvenle yıkanabiliyorsa true, ayrılmalıysa false",
    },
    verdict: {
      type: "string",
      enum: ["Birlikte Yıkanabilir", "Dikkatli Ol — Önlem Al", "Kesinlikle Ayır!"],
    },
    headline: {
      type: "string",
      description: "Maksimum 10 kelimelik çok net karar başlığı",
    },
    why_summary: {
      type: "string",
      description: "Herkesin anında anlayacağı 1-2 cümlelik sebep özeti",
    },
    risk_alerts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: [
              "Renk Akması",
              "Çekme / Keçeleşme",
              "Sürtünme / Tüylenme",
              "Yumuşatıcı / Deterjan",
            ],
          },
          severity: {
            type: "string",
            enum: ["Yüksek", "Orta"],
          },
          message: {
            type: "string",
            description: "Kısa, günlük dille risk açıklaması",
          },
        },
        required: ["type", "severity", "message"],
      },
    },
    wash_groups: {
      type: "array",
      items: {
        type: "object",
        properties: {
          group_name: {
            type: "string",
            description: "Örn: '1. Makine · Beyaz & Pamuklu' veya 'Elde / Hassas Yıkama'",
          },
          items: {
            type: "array",
            items: { type: "string" },
            description: "Bu makineye girecek kıyafetler",
          },
          program: { type: "string" },
          temperature: { type: "string" },
          spin: { type: "string" },
          detergent_tip: { type: "string" },
          softener_allowed: { type: "boolean" },
          extra_tips: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: [
          "group_name",
          "items",
          "program",
          "temperature",
          "spin",
          "detergent_tip",
          "softener_allowed",
          "extra_tips",
        ],
      },
    },
    engineer_note: {
      type: "string",
      description: "2 cümlelik kısa tekstil bilimi açıklaması (Zeynep'in Tekstil Notu)",
    },
  },
  required: [
    "can_wash_together",
    "verdict",
    "headline",
    "why_summary",
    "risk_alerts",
    "wash_groups",
    "engineer_note",
  ],
};

const StainRescueZodSchema = z.object({
  detected_stain: z.string().default("Leke Analizi").transform((s) => s.slice(0, 120)),
  risk_level: z
    .enum([
      "Kolay Çıkar",
      "Dikkatli Müdahale",
      "Hassas Kumaş — Kuru Temizleme Önerilir",
    ])
    .default("Dikkatli Müdahale"),
  headline: z.string().default("").transform((s) => s.slice(0, 180)),
  first_30_seconds: z.string().default("").transform((s) => s.slice(0, 400)),
  never_do: z.array(z.string()).default([]).transform((arr) => arr.slice(0, 6)),
  home_ingredients: z.array(z.string()).default([]).transform((arr) => arr.slice(0, 8)),
  steps: z
    .array(
      z.object({
        step_number: z.number(),
        title: z.string().transform((s) => s.slice(0, 100)),
        detail: z.string().transform((s) => s.slice(0, 500)),
        wait_time: z
          .string()
          .nullable()
          .optional()
          .transform((v) => v ?? null),
      })
    )
    .default([])
    .transform((arr) => arr.slice(0, 7)),
  wash_after: z.object({
    program: z.string().transform((s) => s.slice(0, 60)),
    temperature: z.string().transform((s) => s.slice(0, 40)),
    spin: z.string().transform((s) => s.slice(0, 40)),
    note: z.string().transform((s) => s.slice(0, 300)),
  }),
  dry_clean_warning: z
    .string()
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  engineer_note: z.string().default("").transform((s) => s.slice(0, 700)),
});

const LaundryCheckZodSchema = z.object({
  can_wash_together: z.boolean(),
  verdict: z
    .enum(["Birlikte Yıkanabilir", "Dikkatli Ol — Önlem Al", "Kesinlikle Ayır!"])
    .default("Dikkatli Ol — Önlem Al"),
  headline: z.string().default("").transform((s) => s.slice(0, 180)),
  why_summary: z.string().default("").transform((s) => s.slice(0, 500)),
  risk_alerts: z
    .array(
      z.object({
        type: z.enum([
          "Renk Akması",
          "Çekme / Keçeleşme",
          "Sürtünme / Tüylenme",
          "Yumuşatıcı / Deterjan",
        ]),
        severity: z.enum(["Yüksek", "Orta"]),
        message: z.string().transform((s) => s.slice(0, 300)),
      })
    )
    .default([])
    .transform((arr) => arr.slice(0, 6)),
  wash_groups: z
    .array(
      z.object({
        group_name: z.string().transform((s) => s.slice(0, 80)),
        items: z.array(z.string()).default([]).transform((arr) => arr.slice(0, 10)),
        program: z.string().transform((s) => s.slice(0, 60)),
        temperature: z.string().transform((s) => s.slice(0, 40)),
        spin: z.string().transform((s) => s.slice(0, 40)),
        detergent_tip: z.string().transform((s) => s.slice(0, 180)),
        softener_allowed: z.boolean(),
        extra_tips: z.array(z.string()).default([]).transform((arr) => arr.slice(0, 5)),
      })
    )
    .default([])
    .transform((arr) => arr.slice(0, 4)),
  engineer_note: z.string().default("").transform((s) => s.slice(0, 700)),
});

export async function analyzeStainRescue(
  params: StainRescueRequest
): Promise<StainRescueResult> {
  const { ai, model } = getGeminiClient();

  const hasPhoto = Boolean(params.imageBase64 && params.mimeType);
  const promptLines = [
    params.stainType?.trim()
      ? `Leke türü (kullanıcının belirttiği): ${params.stainType.trim()}`
      : `Leke türü: Kullanıcı seçmedi — fotoğraftaki lekeyi görselden kendin tespit et (renk, kenar yapısı, doku) ve \`detected_stain\` alanında net Türkçe adlandır.`,
    params.fabricType?.trim()
      ? `Kumaş türü: ${params.fabricType.trim()}`
      : `Kumaş türü: Kullanıcı seçmedi — fotoğraftaki kumaş dokusundan tahmin et; kesin emin olunamıyorsa hassas kumaş ihtimalini gözeterek kumaşa ASLA zarar vermeyen en güvenli yöntemi öner.`,
    params.fabricColor?.trim()
      ? `Kıyafet rengi: ${params.fabricColor.trim()}`
      : `Kıyafet rengi: Fotoğraftan tespit et (renkli/koyu ise ağartıcı ve renk açıcı önerme).`,
    params.stainAge
      ? `Lekenin durumu: ${params.stainAge === "fresh" ? "Taze (az önce oldu)" : "Kurumuş / beklemiş leke"}`
      : `Lekenin durumu: Belirtilmedi (fotoğraftan değerlendir; gerekirse taze/kurumuş farkına tek cümleyle değin).`,
    params.extraNote?.trim() ? `Kullanıcı notu: ${params.extraNote.trim()}` : "",
    hasPhoto
      ? `Kullanıcı lekenin fotoğrafını ekledi. Önceliğin fotoğrafta gerçekten gördüğün leke, kumaş dokusu ve renktir.`
      : "",
    `Lütfen bu kumaşa ASLA zarar vermeyen, herkesin 3 saniyede anlayacağı net Türkçe ile adım adım leke çıkarma planını oluştur.`,
  ]
    .filter(Boolean)
    .join("\n");

  const input: Array<
    { type: "text"; text: string } | { type: "image"; data: string; mime_type: string }
  > = [{ type: "text", text: promptLines }];

  if (params.imageBase64 && params.mimeType) {
    input.push({
      type: "image",
      data: params.imageBase64,
      mime_type: params.mimeType,
    });
  }

  const interaction = await createInteractionWithFallback(ai, model, {
    system_instruction: STAIN_RESCUE_SYSTEM_INSTRUCTION,
    store: false,
    input,
    generation_config: { temperature: 0.2 },
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: STAIN_RESCUE_JSON_SCHEMA,
    },
  });

  const rawText = "output_text" in interaction ? interaction.output_text : undefined;
  if (!rawText) {
    throw new Error("Leke analizinden boş yanıt döndü. Lütfen tekrar deneyin.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(extractJsonString(rawText));
  } catch {
    throw new Error("Leke yanıtı çözümlenemedi. Lütfen tekrar deneyin.");
  }

  const validated = StainRescueZodSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new Error("Leke önerisi beklenen formata uymadı. Lütfen tekrar deneyin.");
  }

  return validated.data;
}

export async function analyzeLaundryLoad(
  params: LaundryCheckRequest
): Promise<LaundryCheckResult> {
  const { ai, model } = getGeminiClient();

  const itemLines =
    params.items.length > 0
      ? params.items
          .map(
            (item, idx) =>
              `${idx + 1}. ${item.label} — Renk: ${item.color} — Kumaş: ${item.fabric || "Belirtilmedi"}`
          )
          .join("\n")
      : "Kullanıcı liste seçmedi, sadece fotoğraf çekti: fotoğrafta görünen tüm kıyafetleri (renkleri ve kumaş tipleriyle birlikte, örn: 'Koyu kot pantolon', 'Beyaz tişört', 'Kırmızı triko') tek tek tespit edip gruplara ayır.";

  const promptLines = [
    `Makineye atılacak kıyafetler:`,
    itemLines,
    params.extraNote?.trim() ? `Kullanıcı notu: ${params.extraNote.trim()}` : "",
    params.imageBase64
      ? `Kullanıcı çamaşırların/sepetin fotoğrafını ekledi. Fotoğraftaki her parçanın rengini, kalınlığını, kumaş yapısını ve fermuar/aksesuar detaylarını dikkatlice inceleyip net Türkçe isimlerle makine gruplarına yerleştir.`
      : "",
    `Bu kıyafetler aynı çamaşır makinesinde birlikte yıkanabilir mi? Renk akması, çekme, sürtünme ve yumuşatıcı risklerini kontrol et; herkesin anında uygulayacağı net makine gruplarını çıkar.`,
  ]
    .filter(Boolean)
    .join("\n");

  const input: Array<
    { type: "text"; text: string } | { type: "image"; data: string; mime_type: string }
  > = [{ type: "text", text: promptLines }];

  if (params.imageBase64 && params.mimeType) {
    input.push({
      type: "image",
      data: params.imageBase64,
      mime_type: params.mimeType,
    });
  }

  const interaction = await createInteractionWithFallback(ai, model, {
    system_instruction: LAUNDRY_CHECK_SYSTEM_INSTRUCTION,
    store: false,
    input,
    generation_config: { temperature: 0.2 },
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: LAUNDRY_CHECK_JSON_SCHEMA,
    },
  });

  const rawText = "output_text" in interaction ? interaction.output_text : undefined;
  if (!rawText) {
    throw new Error("Çamaşır analizinden boş yanıt döndü. Lütfen tekrar deneyin.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(extractJsonString(rawText));
  } catch {
    throw new Error("Çamaşır yanıtı çözümlenemedi. Lütfen tekrar deneyin.");
  }

  const validated = LaundryCheckZodSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new Error("Çamaşır önerisi beklenen formata uymadı. Lütfen tekrar deneyin.");
  }

  return validated.data;
}

const BABY_CARE_SYSTEM_INSTRUCTION = `Sen hem tekstil mühendisliği ve bebek tekstil standartları (OEKO-TEX Standard 100 Class I, GOTS, çocuk giysisi mekanik güvenliği) konusunda üst düzey bilgiye sahip bir Türk Tekstil Mühendisi hem de yeni anne-babaların panik yapmadan 3 saniyede anlayabileceği kadar sade ve güven veren bir rehbersin.

BEBEK TEKSTİLİ BİLİMSEL KURALLARIN (ASLA TAVİZ VERME):
1. LİF & NEFES ALMA (TERLETME / PİŞİK / İSİLİK):
   - Bebek teniyle doğrudan temas eden zıbın, badi, pijama, müslin, battaniye için ideal olan %100 organik/penye pamuk, müslin ve sertifikalı bambudur.
   - Direkt tene değen üründe polyester, akrilik, naylon veya poliamid oranı %20'nin üzerindeyse teri emmez, ısı hapseder ve terletme/pişik/isilik riskini artırır -> \`verdict\` en iyi ihtimalle "Dikkatli Kullanım — Önlem Al" veya direkt ten temasında "Önerilmez — Temas Riski" olmalıdır (dış mont/tulum ise altına %100 pamuk katman şartıyla uygun olabilir).
   - Yün, mohair, polar ve uzun tüylü peluş kumaşlar 0-6 ay yenidoğan cildinde kaşıntı ve minik liflerin ağız/buruna kaçma riski taşır; çıplak tene değil, pamuklu iç katman üzerine önerilir.
2. AKSESUAR, BOYA & MEKANİK GÜVENLİK:
   - Küçük düğme, boncuk, payet, gevşek aplik, uzun kordon/bağcık -> yutma/boğulma riski olarak mutlaka uyar.
   - Kalın plastik (plastisol) baskılar hava geçirmez ve terletir; koyu/neon boyalı ürünlerde ilk yıkamada renk akması ve cilt teması uyarısı ver; ensedeki sert etiketlerin kesilmesini hatırlat.
3. BEBEK YIKAMA & KİMYASAL KİLİDİ (ÇOK KRİTİK):
   - Bebek kıyafetlerinde YUMUŞATICI KULLANILMAMALIDIR (\`softener_allowed: false\`). Yumuşatıcı lif üzerinde parfümlü kimyasal film bırakır, bebek cildini tahriş edebilir ve pamuğun emiciliğini düşürür.
   - Enzimsiz, parfümsüz sıvı bebek deterjanı veya saf zeytinyağlı granül sabun + **ekstra / çift durulama** öner.
   - Yeni alınan her bebek kıyafeti mutlaka giydirmeden önce yıkanmalıdır.
   - İlk aylarda tersinden buharlı ütü (hijyen + yumuşaklık için, yüksek ısıya dayanan pamuklarda) güzel bir pratik ipucudur.
4. KİMYASALSIZ BEBEK LEKE KURTARMA (Eğer istek veya fotoğraf leke içeriyorsa \`stain_plan\` doldur, leke yoksa \`null\` bırak):
   - ASLA klorlu çamaşır suyu, sert leke çıkarıcı spreyler, ağır parfümlü deterjan veya optik ağartıcı önerme!
   - Anne sütü / mama / kusmuk (protein lekesi): ASLA sıcak suyla başlama — önce soğuk suyla akıt, sonra saf beyaz sabun veya bebek şampuanıyla nazikçe köpürt, çift durula.
   - Kaka / meyve püresi (havuç, muz, şeftali): Soğuk suyla akıt + saf zeytinyağlı/beyaz sabunla çitile + doğal güneş ışığında (UV etkisi) kurutmak sarı lekeyi kimyasalsız açar; zor lekede bebek güvenli oksijenli baz (perkarbonat) + mutlaka çift durulama.
5. DİL & SINIR KURALI:
   - Tıbbi teşhis veya ilaç/krem önerisi ASLA yapma; yalnızca tekstil ve yıkama güvenliği rehberi ver.
   - Ana alanlarda akademik jargon KULLANMA. Çok kısa, net, sakin günlük Türkçe yaz.
   - Kısa tekstil bilimi açıklamasını SADECE \`engineer_note\` alanına koy (2 cümle).

SADECE istenen JSON şemasında yanıt ver.`;

const BABY_CARE_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    detected_item: {
      type: "string",
      description: "Tespit edilen bebek ürünü veya lekesi (örn: 'Yenidoğan Zıbın · %100 Pamuk' veya 'Mama Lekesi · Bebek Kıyafeti')",
    },
    verdict: {
      type: "string",
      enum: [
        "Bebek Cildi İçin Güvenli",
        "Dikkatli Kullanım — Önlem Al",
        "Önerilmez — Temas Riski",
      ],
    },
    safety_score: {
      type: "number",
      description: "1 ile 10 arası bebek cildi ve tekstil güvenlik puanı",
    },
    headline: {
      type: "string",
      description: "Maksimum 9 kelimelik sakin ve net karar başlığı",
    },
    skin_summary: {
      type: "string",
      description: "1-2 kısa cümlelik nefes alma, terletme ve cilt teması özeti",
    },
    hazard_flags: {
      type: "array",
      items: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: [
              "Terletme / Pişik",
              "Alerjen / Boya",
              "Aksesuar / Yutma",
              "Yıkama / Kimyasal",
            ],
          },
          severity: { type: "string", enum: ["Yüksek", "Orta"] },
          message: { type: "string" },
        },
        required: ["category", "severity", "message"],
      },
    },
    wash_protocol: {
      type: "object",
      properties: {
        program: { type: "string" },
        temperature: { type: "string" },
        rinse: { type: "string", description: "Örn: 'Çift Durulama'" },
        detergent: { type: "string" },
        softener_allowed: { type: "boolean" },
        ironing_tip: { type: "string" },
      },
      required: [
        "program",
        "temperature",
        "rinse",
        "detergent",
        "softener_allowed",
        "ironing_tip",
      ],
    },
    stain_plan: {
      type: ["object", "null"],
      properties: {
        first_step: { type: "string" },
        safe_ingredients: { type: "array", items: { type: "string" } },
        steps: { type: "array", items: { type: "string" } },
        avoid: { type: "array", items: { type: "string" } },
      },
      required: ["first_step", "safe_ingredients", "steps", "avoid"],
    },
    engineer_note: {
      type: "string",
      description: "2 cümlelik kısa tekstil mühendisi açıklaması (Zeynep'in Tekstil Notu)",
    },
  },
  required: [
    "detected_item",
    "verdict",
    "safety_score",
    "headline",
    "skin_summary",
    "hazard_flags",
    "wash_protocol",
    "stain_plan",
    "engineer_note",
  ],
};

const BabyCareZodSchema = z.object({
  detected_item: z.string().default("Bebek Tekstili").transform((s) => s.slice(0, 120)),
  verdict: z
    .enum([
      "Bebek Cildi İçin Güvenli",
      "Dikkatli Kullanım — Önlem Al",
      "Önerilmez — Temas Riski",
    ])
    .default("Dikkatli Kullanım — Önlem Al"),
  safety_score: z
    .number()
    .default(7)
    .transform((n) => Math.max(1, Math.min(10, Math.round(n * 10) / 10))),
  headline: z.string().default("").transform((s) => s.slice(0, 160)),
  skin_summary: z.string().default("").transform((s) => s.slice(0, 400)),
  hazard_flags: z
    .array(
      z.object({
        category: z.enum([
          "Terletme / Pişik",
          "Alerjen / Boya",
          "Aksesuar / Yutma",
          "Yıkama / Kimyasal",
        ]),
        severity: z.enum(["Yüksek", "Orta"]),
        message: z.string().transform((s) => s.slice(0, 260)),
      })
    )
    .default([])
    .transform((arr) => arr.slice(0, 5)),
  wash_protocol: z.object({
    program: z.string().transform((s) => s.slice(0, 60)),
    temperature: z.string().transform((s) => s.slice(0, 40)),
    rinse: z.string().transform((s) => s.slice(0, 50)),
    detergent: z.string().transform((s) => s.slice(0, 160)),
    softener_allowed: z.boolean().transform(() => false),
    ironing_tip: z.string().transform((s) => s.slice(0, 160)),
  }),
  stain_plan: z
    .object({
      first_step: z.string().transform((s) => s.slice(0, 260)),
      safe_ingredients: z.array(z.string()).default([]).transform((a) => a.slice(0, 6)),
      steps: z.array(z.string()).default([]).transform((a) => a.slice(0, 5)),
      avoid: z.array(z.string()).default([]).transform((a) => a.slice(0, 4)),
    })
    .nullable()
    .optional()
    .transform((v) => v ?? null),
  engineer_note: z.string().default("").transform((s) => s.slice(0, 600)),
});

export async function analyzeBabyCare(
  params: BabyCareRequest
): Promise<BabyCareResult> {
  const { ai, model } = getGeminiClient();

  const hasPhoto = Boolean(params.imageBase64 && params.mimeType);
  const promptLines = [
    params.ageGroup
      ? `Bebek yaş grubu: ${params.ageGroup}`
      : `Bebek yaş grubu: Belirtilmedi (en hassas yenidoğan/0-12 ay standardını gözet).`,
    params.topic?.trim()
      ? `Konu / Seçim: ${params.topic.trim()}`
      : `Konu / Seçim: Kullanıcı seçmedi — fotoğraftan (etiket içeriği, kumaş dokusu, aksesuarlar veya bebek lekesi) kendin analiz et.`,
    params.extraNote?.trim() ? `Ek not: ${params.extraNote.trim()}` : "",
    hasPhoto
      ? `Kullanıcı bebek kıyafeti, bakım etiketi veya leke fotoğrafı ekledi. Fotoğraftaki lif oranlarını, baskı/düğme/tüy detaylarını ve varsa lekeyi dikkatlice incele.`
      : "",
    `Bebek cildi için nefes alma/terletme güvenliğini, kimyasalsız yıkama protokolünü ve leke söz konusuysa kimyasalsız bebek leke planını sade günlük Türkçe ile döndür.`,
  ]
    .filter(Boolean)
    .join("\n");

  const input: Array<
    { type: "text"; text: string } | { type: "image"; data: string; mime_type: string }
  > = [{ type: "text", text: promptLines }];

  if (params.imageBase64 && params.mimeType) {
    input.push({
      type: "image",
      data: params.imageBase64,
      mime_type: params.mimeType,
    });
  }

  const interaction = await createInteractionWithFallback(ai, model, {
    system_instruction: BABY_CARE_SYSTEM_INSTRUCTION,
    store: false,
    input,
    generation_config: { temperature: 0.2 },
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: BABY_CARE_JSON_SCHEMA,
    },
  });

  const rawText = "output_text" in interaction ? interaction.output_text : undefined;
  if (!rawText) {
    throw new Error("Bebek güvenlik analizinden boş yanıt döndü. Lütfen tekrar deneyin.");
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(extractJsonString(rawText));
  } catch {
    throw new Error("Bebek analiz yanıtı çözümlenemedi. Lütfen tekrar deneyin.");
  }

  const validated = BabyCareZodSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new Error("Bebek analiz sonucu beklenen formata uymadı. Lütfen tekrar deneyin.");
  }

  return validated.data;
}

