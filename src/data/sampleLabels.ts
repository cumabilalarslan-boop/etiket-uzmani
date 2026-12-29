import type { GarmentCategoryId, LabelAnalysisResult } from "@/types/analysis";

export interface SampleLabelDemo {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeTone: "good" | "bad";
  category: GarmentCategoryId;
  analysis: LabelAnalysisResult;
}

export const SAMPLE_LABEL_DEMOS: SampleLabelDemo[] = [
  {
    id: "sample_acrylic_sweater",
    title: "%80 Akrilik Kışlık Kazak",
    subtitle: "İlk bakışta yumuşak, peki 3 hafta sonra?",
    badgeText: "4.2 / 10 · Uzak Dur",
    badgeTone: "bad",
    category: "knitwear",
    analysis: {
      is_valid_label: true,
      error_message: null,
      detected_language: "Çok Dilli (EN / TR)",
      overall_score: 4.2,
      verdict: "Uzak Dur",
      headline: "Kısa sürede yoğun tüylenme ve terletme riski yüksek",
      fibers: [
        {
          name: "Akrilik",
          percentage: 80,
          type: "Sentetik",
          short_note:
            "Yünün ucuz taklididir; nefes almaz, elektriklenir ve sürtünmeyle hızla boncuklanır.",
        },
        {
          name: "Polyester",
          percentage: 20,
          type: "Sentetik",
          short_note:
            "Dayanıklılık eklese de akrilikle birleştiğinde kapalı alanda terletmeyi artırır.",
        },
      ],
      metrics: {
        breathability: {
          score: 1,
          label: "Çok Düşük",
          detail:
            "Tamamen sentetik karışım ısıyı hapseder; kapalı ortamda hızlı terletme ve koku yapar.",
        },
        pilling_risk: {
          score: 1,
          label: "Yüksek Risk",
          detail:
            "%80 akrilik kazaklar özellikle kol altı ve çanta sürtünmesinde birkaç giyimde tüylenir.",
        },
        shrinkage_risk: {
          score: 4,
          label: "Düşük Risk",
          detail: "Sentetik lifler sıcak suya maruz kalmadıkça belirgin çekme yapmaz.",
        },
        care_ease: {
          score: 3,
          label: "Orta",
          detail:
            "Ütü istemez ama yüksek ısıda lifler sertleşip parlayabilir; düşük ısıda yıkanmalıdır.",
        },
      },
      engineer_comment:
        "Kazak/Triko kategorisinde %100 sentetik (%80 akrilik + %20 polyester) bir karışım yalnızca çok düşük fiyatlı geçici bir parça olarak düşünülebilir. İlk dokunuşta yumuşak görünse de birkaç hafta içinde yoğun boncuklanma yapar ve nefes almadığı için konforu düşürür; benzer bütçede pamuk-yün veya en az %40 doğal lif içeren trikolara yönelmeniz daha sağlıklı olur.",
      care_instructions: [
        "30°C hassas programda ve ters çevirerek yıkayın",
        "Kurutma makinesine kesinlikle atmayın",
        "Askıya asmadan düz bir havlu üzerine sererek kurutun",
        "Ağartıcı ve çamaşır suyu kullanmayın",
        "Gerekirse en düşük ısıda (110°C) buharsız ütüleyin",
      ],
      story_summary:
        "%80 Akrilik kazak almadan iki kez düşün: birkaç giyimde tüylenme ve terletme riski çok yüksek.",
      machine_setting: {
        program: "Hassas / Sentetik",
        temperature: "30°C",
        spin: "600 Devir",
        drying: "Sererek Kurut",
      },
      price_evaluation: {
        price_tl: 1899,
        verdict: "Pahalı",
        summary:
          "%80 akrilik ve %20 polyester tamamen sentetik bir triko için 1.899 TL oldukça yüksek; bu bütçeyle en az %40 yün veya pamuk karışımlı alternatifler bulabilirsiniz.",
      },
    },
  },
  {
    id: "sample_cotton_linen_shirt",
    title: "%70 Pamuk · %30 Keten Gömlek",
    subtitle: "Dengeli doğal yazlık dokuma",
    badgeText: "8.8 / 10 · Alınabilir",
    badgeTone: "good",
    category: "tshirt_shirt",
    analysis: {
      is_valid_label: true,
      error_message: null,
      detected_language: "İtalyanca / İngilizce",
      overall_score: 8.8,
      verdict: "Alınabilir",
      headline: "Yaz için nefes alan, uzun ömürlü doğal karışım",
      fibers: [
        {
          name: "Pamuk",
          percentage: 70,
          type: "Doğal",
          short_note:
            "Yumuşak ten teması sağlar, nemi emer ve ketenin sertliğini dengeler.",
        },
        {
          name: "Keten",
          percentage: 30,
          type: "Doğal",
          short_note:
            "Yüksek ısı iletkenliğiyle serin tutar ve kumaşa tok, uzun ömürlü karakter verir.",
        },
      ],
      metrics: {
        breathability: {
          score: 5,
          label: "Mükemmel",
          detail:
            "Tamamen doğal pamuk-keten dokuma sıcak havalarda hava dolaşımını en üst düzeyde tutar.",
        },
        pilling_risk: {
          score: 5,
          label: "Çok Düşük Risk",
          detail:
            "Keten ve kaliteli pamuk lifleri sürtünmeye dayanıklıdır, boncuklanma yapmaz.",
        },
        shrinkage_risk: {
          score: 3,
          label: "Orta Risk",
          detail:
            "Doğal lifler 40°C üstü yıkamada %2–3 çekme yapabilir; 30°C yıkama formu korur.",
        },
        care_ease: {
          score: 3,
          label: "Orta",
          detail:
            "%30 keten doğal olarak kırışır ancak %70 pamuk sayesinde saf ketene göre çok daha kolay ütülenir.",
        },
      },
      engineer_comment:
        "Tişört/Gömlek kategorisinde %70 pamuk ve %30 keten oldukça dengeli bir mühendislik oranıdır. Saf ketenin aşırı kırışma derdini pamuk yumuşatırken, ketenin serin tutma ve tok duruş avantajını korur; günlük kullanımda terletmeden yıllarca giyilebilecek nitelikli bir seçimdir.",
      care_instructions: [
        "30°C normal veya hassas programda benzer renklerle yıkayın",
        "Kurutma makinesine atmayın; çekme riskini artırır",
        "Hafif nemliyken orta ısıda (150°C) buharlı ütüleyin",
        "Ağartıcı kullanmayın",
      ],
      story_summary:
        "%70 Pamuk + %30 Keten gömlek: serin tutan, tüylenmeyen ve günlük kullanım için çok dengeli bir doğal karışım.",
      machine_setting: {
        program: "Hassas Pamuklu",
        temperature: "30°C",
        spin: "800 Devir",
        drying: "Askıda Kurut",
      },
      price_evaluation: {
        price_tl: 1190,
        verdict: "Makul",
        summary:
          "Tamamen doğal %70 pamuk + %30 keten dokuma bir gömlek için 1.190 TL günümüz piyasasında dengeli ve uzun ömürlü bir fiyat/performans sunuyor.",
      },
    },
  },
];
