import type { FiberOrigin } from "@/types/analysis";

export interface FabricDictionaryEntry {
  id: string;
  name: string;
  englishNames: string[];
  origin: FiberOrigin;
  originLabel: string;
  breathability: number; // 1-5
  pillingResistance: number; // 1-5
  summary: string;
  bestFor: string;
  watchOut: string;
}

export type CareSymbolIconKey =
  | "wash_gentle"
  | "wash_hand"
  | "no_tumble_dry"
  | "flat_dry"
  | "iron_low"
  | "no_bleach"
  | "dry_clean";

export interface CareSymbolEntry {
  id: string;
  group: "Yıkama" | "Kurutma" | "Ütüleme" | "Ağartıcı" | "Kuru Temizleme";
  iconKey: CareSymbolIconKey;
  code: string;
  title: string;
  meaning: string;
  engineerTip: string;
}

export const FABRIC_DICTIONARY: FabricDictionaryEntry[] = [
  {
    id: "cotton",
    name: "Pamuk",
    englishNames: ["Cotton", "Baumwolle", "Coton", "Algodón"],
    origin: "natural",
    originLabel: "Doğal Bitkisel",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Cilt dostu, nefes alan ve nemi yüksek oranda emen en yaygın doğal liftir. Penye ve uzun elyaflı (Supima/Mısır) pamuk çok daha dayanıklıdır.",
    bestFor: "Tişört, gömlek, iç giyim, bebek kıyafetleri, jean",
    watchOut: "Yüksek ısıda çekme yapabilir; %100 pamuk çabuk kırışır.",
  },
  {
    id: "linen",
    name: "Keten",
    englishNames: ["Linen", "Flax", "Lin", "Leinen", "Lino"],
    origin: "natural",
    originLabel: "Doğal Bitkisel",
    breathability: 5,
    pillingResistance: 5,
    summary:
      "Doğal lifler arasında en serin tutan ve ısıyı en hızlı ileten kumaştır. Yıkandıkça yumuşar ve çok uzun ömürlüdür.",
    bestFor: "Yazlık gömlek, pantolon, ceket, elbise",
    watchOut: "Esnek değildir ve doğal olarak kırışır; hafif nemliyken ütülemek kolaylaştırır.",
  },
  {
    id: "wool",
    name: "Yün",
    englishNames: ["Wool", "Lana", "Laine", "Wolle", "Merino"],
    origin: "natural",
    originLabel: "Doğal Hayvansal",
    breathability: 5,
    pillingResistance: 3,
    summary:
      "Mükemmel ısı yalıtımı sağlar, nemi buhar halinde dışarı atar ve doğal olarak koku tutmaz. Merinos yünü cildi kaşındırmaz.",
    bestFor: "Kaşe kaban, triko kazak, kışlık takım elbise, atkı",
    watchOut: "Sıcak su ve kurutma makinesinde hızla çeker/keçeleşir. Düz zeminde sererek kurutun.",
  },
  {
    id: "viscose",
    name: "Viskon",
    englishNames: ["Viscose", "Rayon", "Viskose"],
    origin: "semi_synthetic",
    originLabel: "Yarı Sentetik (Selüloz)",
    breathability: 4,
    pillingResistance: 3,
    summary:
      "Ağaç hamuru selülozundan üretilir. İpeksi dökümlüdür, cildi serin tutar ve terletmez; yazlık elbiselerde çok sevilir.",
    bestFor: "Bluz, elbise, yazlık gömlek, astar",
    watchOut: "Islakken zayıflar ve yüksek ısıda belirgin çekme yapabilir. 30°C hassas program şarttır.",
  },
  {
    id: "lyocell_modal",
    name: "Lyocell (Tencel) / Modal",
    englishNames: ["Lyocell", "Tencel", "Modal"],
    origin: "semi_synthetic",
    originLabel: "Yarı Sentetik (Yeni Nesil)",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Viskonun çok daha gelişmiş ve çevre dostu versiyonudur. Islakken bile dayanıklıdır, ipeksi yumuşaktır ve çekme riski düşüktür.",
    bestFor: "Premium tişört, iç giyim, gömlek, pijama, akışkan pantolon",
    watchOut: "Yüksek ısıda ütü parlama yapabilir; tersten orta/düşük ısıda ütüleyin.",
  },
  {
    id: "polyester",
    name: "Polyester",
    englishNames: ["Polyester", "Poliéster", "Poliestere"],
    origin: "synthetic",
    originLabel: "Sentetik (Petrol Bazlı)",
    breathability: 2,
    pillingResistance: 3,
    summary:
      "Çok dayanıklı, kırışmayan ve hızlı kuruyan bir liftir. Dış giyim ve teknik spor ürünlerinde vazgeçilmezdir.",
    bestFor: "Yağmurluk, mont, spor/aktif giyim, pileli etek",
    watchOut: "Günlük tişört/gömlekte hava geçirgenliği düşük olduğundan terletme ve koku yapabilir.",
  },
  {
    id: "polyamide",
    name: "Poliamid (Naylon)",
    englishNames: ["Polyamide", "Nylon", "Poliamida"],
    origin: "synthetic",
    originLabel: "Sentetik",
    breathability: 2,
    pillingResistance: 4,
    summary:
      "Aşınmaya en dayanıklı sentetik liflerden biridir. Polyestere göre daha yumuşak dokuludur; yün kazaklara %15–20 eklendiğinde ömrünü uzatır.",
    bestFor: "Şişme mont, mayo, spor tayt, çorap, dayanıklı dış giyim",
    watchOut: "Yüksek ütü ısısında eriyebilir; doğrudan sıcak ütü temasından kaçının.",
  },
  {
    id: "acrylic",
    name: "Akrilik",
    englishNames: ["Acrylic", "Acryl", "Acrílico", "Acrilico"],
    origin: "synthetic",
    originLabel: "Sentetik",
    breathability: 1,
    pillingResistance: 1,
    summary:
      "Yünün ucuz taklidi olarak üretilir. İlk dokunuşta yumuşak görünse de nefes almaz, elektriklenir ve kısa sürede tüylenir.",
    bestFor: "Ekonomik aksesuarlar, nadiren giyilen dış parçalar",
    watchOut: "%100 akrilik kazaklar birkaç giyimde yoğun boncuklanma yapar ve terletir.",
  },
  {
    id: "elastane",
    name: "Elastan (Likra)",
    englishNames: ["Elastane", "Spandex", "Lycra", "Elasthan"],
    origin: "synthetic",
    originLabel: "Sentetik (Esnek)",
    breathability: 2,
    pillingResistance: 4,
    summary:
      "Kumaşa esneklik ve vücuda oturan form kazandırır. Genellikle diğer liflere %1–5 oranında karıştırılır.",
    bestFor: "Jean, spor giyim, iç giyim, dar kesim gömlek",
    watchOut: "Kurutma makinesi ve yumuşatıcı elastan lifini kırarak kumaşta sarkma (diz/dirsek izi) oluşturur.",
  },
];

export const CARE_SYMBOLS: CareSymbolEntry[] = [
  {
    id: "wash_30_gentle",
    group: "Yıkama",
    iconKey: "wash_gentle",
    code: "30°C",
    title: "30°C Hassas / Narin Yıkama",
    meaning:
      "Altındaki tek çizgi, düşük mekanik hareket ve düşük sıkma devri (600–800 devir) gerektirir.",
    engineerTip: "Viskon, modal ve ince örme ürünlerde çekmeyi önleyen en güvenli ayardır.",
  },
  {
    id: "wash_hand",
    group: "Yıkama",
    iconKey: "wash_hand",
    code: "ELDE",
    title: "Yalnızca Elde Yıkama",
    meaning:
      "Makine tamburu kumaşın liflerini bozabilir. Ilık veya soğuk suda çitilemeden, bastırarak yıkayın.",
    engineerTip: "Çamaşır makinenizin gerçek 'Elde Yıkama / Yünlü' programı (soğuk su, sıfır sıkma) alternatiftir.",
  },
  {
    id: "no_tumble_dry",
    group: "Kurutma",
    iconKey: "no_tumble_dry",
    code: "YOK",
    title: "Kurutma Makinesine Atılmaz",
    meaning:
      "Kare içinde çarpılı daire: Isılı tambur kurutma kumaşı çeker, tüylendirir veya elastanını bozar.",
    engineerTip: "Türkiye'de kıyafet ömrünü en çok kısaltan hata bu sembolü görmezden gelmektir.",
  },
  {
    id: "flat_dry",
    group: "Kurutma",
    iconKey: "flat_dry",
    code: "SER",
    title: "Sererek (Düz Zeminde) Kurutun",
    meaning:
      "Kare içinde yatay çizgi: Islak ağırlıkla askıda sarkmaması için havlu üzerine sererek kurutulmalıdır.",
    engineerTip: "Triko, yün kazak ve ağır örme hırkalarda omuz izi ve uzamayı önler.",
  },
  {
    id: "iron_low",
    group: "Ütüleme",
    iconKey: "iron_low",
    code: "110°C",
    title: "Düşük Isıda Ütüleme",
    meaning:
      "Tek noktalı ütü: Buharsız veya çok düşük ısıda (max 110°C) ütüleyin.",
    engineerTip: "Akrilik, poliamid, polyester ve elastan karışımlarında parlama/erime riskini engeller.",
  },
  {
    id: "no_bleach",
    group: "Ağartıcı",
    iconKey: "no_bleach",
    code: "YASAK",
    title: "Ağartıcı / Çamaşır Suyu Kullanılmaz",
    meaning:
      "Üzeri çarpılı üçgen: Klorlu veya oksijenli ağartıcılar lif yapısını yakar ve rengi bozar.",
    engineerTip: "Optik parlatıcı içeren ağır beyaz deterjanlardan da uzak durun.",
  },
  {
    id: "dry_clean_p",
    group: "Kuru Temizleme",
    iconKey: "dry_clean",
    code: "P",
    title: "Profesyonel Kuru Temizleme (P)",
    meaning:
      "Daire içinde P harfi: Su yerine özel solvent ile profesyonel temizleme önerilir.",
    engineerTip: "Astarlı kaban, blazer ceket ve yapısal omuzlu dış giyimlerde formu korur.",
  },
];
