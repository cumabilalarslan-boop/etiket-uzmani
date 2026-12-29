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
  // --- DOĞAL BİTKİSEL LİFLER ---
  {
    id: "cotton",
    name: "Pamuk",
    englishNames: ["Cotton", "Baumwolle", "Coton", "Algodón", "CO"],
    origin: "natural",
    originLabel: "Doğal Bitkisel",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Cilt dostu, nefes alan ve nemi yüksek oranda emen en yaygın doğal liftir. Penye ve uzun elyaflı pamuk türleri çok daha pürüzsüz ve dayanıklıdır.",
    bestFor: "Tişört, gömlek, iç giyim, bebek kıyafetleri, jean",
    watchOut: "Yüksek ısıda çekme yapabilir; %100 pamuk çabuk kırışır.",
  },
  {
    id: "organic_cotton",
    name: "Organik Pamuk",
    englishNames: ["Organic Cotton", "Bio-Baumwolle", "Coton Biologique"],
    origin: "natural",
    originLabel: "Doğal Bitkisel",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Sentetik pestisit ve ağır kimyasal apreleme kullanılmadan yetiştirilen pamuk lifidir. Hassas ciltler ve bebek giyimi için en güvenli seçeneklerdendir.",
    bestFor: "Bebek/çocuk giyimi, hassas cilt iç giyim, günlük tişört",
    watchOut: "Sert kimyasal fikse yapılmadığı için koyu renklerde 30°C yıkama rengi daha iyi korur.",
  },
  {
    id: "linen",
    name: "Keten",
    englishNames: ["Linen", "Flax", "Lin", "Leinen", "Lino", "LI"],
    origin: "natural",
    originLabel: "Doğal Bitkisel",
    breathability: 5,
    pillingResistance: 5,
    summary:
      "Doğal lifler arasında en serin tutan ve ısıyı en hızlı ileten kumaştır. Yıkandıkça yumuşar, boncuklanma yapmaz ve yıllarca dayanır.",
    bestFor: "Yazlık gömlek, pantolon, ceket, elbise",
    watchOut: "Esnek değildir ve doğal olarak kırışır; hafif nemliyken ütülemek işinizi kolaylaştırır.",
  },
  {
    id: "hemp",
    name: "Kenevir",
    englishNames: ["Hemp", "Hanf", "Chanvre", "Cáñamo", "CA"],
    origin: "natural",
    originLabel: "Doğal Bitkisel",
    breathability: 5,
    pillingResistance: 5,
    summary:
      "Ketene benzeyen, son derece mukavemetli ve doğal antibakteriyel özellikli bitkisel liftir. Sürtünmeye karşı en dayanıklı doğal liflerdendir.",
    bestFor: "Yazlık gömlek, denim karışımları, dayanıklı pantolon, ceket",
    watchOut: "İlk alındığında sert dokulu olabilir; yıkandıkça yumuşar ve keten gibi kırışır.",
  },
  {
    id: "ramie",
    name: "Rami",
    englishNames: ["Ramie", "Ramia", "RA"],
    origin: "natural",
    originLabel: "Doğal Bitkisel",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Isırgangiller familyasından elde edilen, parlak görünümlü ve hafif bitkisel liftir. Nem emiciliği yüksek, yaz sıcaklarında çok ferahtır.",
    bestFor: "Yazlık ince gömlek, bluz, hafif triko karışımları",
    watchOut: "Kırılgan ve düşük esnekliğe sahiptir; yüksek devirde sıkma ve sert katlamadan kaçının.",
  },

  // --- DOĞAL HAYVANSAL / PROTEİN LİFLERİ ---
  {
    id: "wool",
    name: "Yün",
    englishNames: ["Wool", "Lana", "Laine", "Wolle", "Merinos", "WO"],
    origin: "natural",
    originLabel: "Doğal Hayvansal",
    breathability: 5,
    pillingResistance: 3,
    summary:
      "Mükemmel ısı yalıtımı sağlar, nemi buhar halinde dışarı atar ve doğal olarak koku tutmaz. İnce mikronlu merinos yünü cildi kaşındırmaz.",
    bestFor: "Kaşe kaban, triko kazak, kışlık takım elbise, atkı",
    watchOut: "Sıcak su ve kurutma makinesinde hızla çeker ve keçeleşir. Düz zeminde sererek kurutun.",
  },
  {
    id: "cashmere",
    name: "Kaşmir",
    englishNames: ["Cashmere", "Kaschmir", "Cachemire", "WS"],
    origin: "natural",
    originLabel: "Doğal Hayvansal",
    breathability: 5,
    pillingResistance: 2,
    summary:
      "Kaşmir keçisinin ince alt tüyünden elde edilen, olağanüstü hafif ve yumuşak lüks liftir. Standart yüne göre çok daha yüksek ısı yalıtımı sunar.",
    bestFor: "Premium triko kazak, şal, atkı, lüks kaban karışımları",
    watchOut: "Kısa ve çok ince lifli olduğu için sürtünme bölgelerinde doğal olarak tüylenir; soğuk suda elde yıkanmalıdır.",
  },
  {
    id: "alpaca",
    name: "Alpaka",
    englishNames: ["Alpaca", "Alpaka", "WP"],
    origin: "natural",
    originLabel: "Doğal Hayvansal",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Lanolin içermediği için hipoalerjenik kabul edilen, içi boş lif yapısıyla hafif ama çok sıcak tutan doğal liftir. Yüne göre daha az tüylenir.",
    bestFor: "Kışlık kazak, hırka, paltolar, hassas cilt trikoları",
    watchOut: "Sıcak su ve makine kurutması yapısını bozar; yalnızca soğuk suda hassas bakım gerektirir.",
  },
  {
    id: "mohair",
    name: "Moher",
    englishNames: ["Mohair", "WM"],
    origin: "natural",
    originLabel: "Doğal Hayvansal",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Ankara keçisinden elde edilen, doğal parlaklığa ve kabarık (tüylü) dokuya sahip dayanıklı protein lifidir. Kırışmaya karşı dirençlidir.",
    bestFor: "Kabarık triko kazak, atkı, lüks kaban ve takım elbise karışımları",
    watchOut: "Hassas ciltlerde doğrudan çıplak tene temas ettiğinde batma/kaşıntı yapabilir; içine ince katmanla giyilmesi önerilir.",
  },
  {
    id: "angora",
    name: "Angora",
    englishNames: ["Angora", "WA"],
    origin: "natural",
    originLabel: "Doğal Hayvansal",
    breathability: 5,
    pillingResistance: 2,
    summary:
      "Angora tavşanından elde edilen, bulutsu yumuşaklıkta ve çok hafif bir ısı yalıtım lifidir. Genellikle yün veya poliamid ile karıştırılarak güçlendirilir.",
    bestFor: "Yumuşak kışlık hırka, bere, eldiven, sıcak tutan trikolar",
    watchOut: "Tüy dökme eğilimi yüksektir; koyu renk dış giyimle birlikte kullanımda tüy bırakabilir ve kuru temizleme/soğuk elde yıkama ister.",
  },
  {
    id: "silk",
    name: "İpek",
    englishNames: ["Silk", "Seide", "Soie", "Seta", "SE"],
    origin: "natural",
    originLabel: "Doğal Hayvansal",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Doğal parlaklığı, akışkan dökümü ve ısı dengeleyici özelliğiyle en seçkin doğal protein lifidir. Yazın serin, kışın sıcak tutar.",
    bestFor: "Gömlek, bluz, elbise, eşarp, kravat, lüks iç giyim",
    watchOut: "Ter, parfüm, yüksek ısı ve alkali deterjanlar lifi sarartıp zayıflatır; nötr şampuan veya kuru temizleme gerekir.",
  },

  // --- YARI SENTETİK (REJENERE SELÜLOZİK) LİFLER ---
  {
    id: "viscose",
    name: "Viskon",
    englishNames: ["Viscose", "Rayon", "Viskose", "CV"],
    origin: "semi_synthetic",
    originLabel: "Yarı Sentetik (Selüloz)",
    breathability: 4,
    pillingResistance: 3,
    summary:
      "Ağaç hamuru selülozundan üretilir. İpeksi dökümlüdür, cildi serin tutar ve terletmez; yazlık elbiselerde çok tercih edilir.",
    bestFor: "Bluz, elbise, yazlık gömlek, astar",
    watchOut: "Islakken mukavemeti düşer ve yüksek ısıda belirgin çekme yapabilir. 30°C hassas program şarttır.",
  },
  {
    id: "modal",
    name: "Modal",
    englishNames: ["Modal", "CMD"],
    origin: "semi_synthetic",
    originLabel: "Yarı Sentetik (Selüloz)",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Kayın ağacı selülozundan üretilen yüksek yaş mukavemetli jenerik selüloz lifidir. Viskona göre çok daha dayanıklıdır, defalarca yıkamada bile yumuşaklığını ve rengini korur.",
    bestFor: "İç giyim, pijama, premium tişört, ev giyimi, yumuşak gömlek",
    watchOut: "Yüksek ısıda ütü parlama yapabilir; 30°C hassas yıkama ve düşük devir ömrünü uzatır.",
  },
  {
    id: "lyocell",
    name: "Lyocell",
    englishNames: ["Lyocell", "CLY"],
    origin: "semi_synthetic",
    originLabel: "Yarı Sentetik (Selüloz)",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Kapalı döngü çevre dostu süreçle ağaç selülozundan üretilen yeni nesil jenerik liftir. Nem transferi çok yüksektir, serin tutar ve akışkan döküm verir.",
    bestFor: "Yazlık gömlek, akışkan pantolon, denim karışımları, elbise",
    watchOut: "Yüksek devirli sürtünmede yüzeyde hafif beyazlaşma (fibrilasyon) oluşabilir; ters çevirip düşük devirde yıkayın.",
  },
  {
    id: "cupro",
    name: "Kupro",
    englishNames: ["Cupro", "CUP"],
    origin: "semi_synthetic",
    originLabel: "Yarı Sentetik (Selüloz)",
    breathability: 5,
    pillingResistance: 4,
    summary:
      "Pamuk tohumu etrafındaki kısa linter liflerinden üretilen, ipeğe en yakın dokunuşu sunan nefes alan rejenere liftir. Statik elektriklenmeyi azaltır.",
    bestFor: "Kaliteli ceket/kaban astarı, dökümlü elbise, saten görünümlü bluz",
    watchOut: "Su damlası lekesi bırakabilir ve ıslakken narindir; hassas yıkama veya kuru temizleme önerilir.",
  },
  {
    id: "bamboo",
    name: "Bambu Viskon",
    englishNames: ["Bamboo Viscose", "Bambus", "Bambou"],
    origin: "semi_synthetic",
    originLabel: "Yarı Sentetik (Selüloz)",
    breathability: 5,
    pillingResistance: 3,
    summary:
      "Bambu selülozundan üretilen, son derece yumuşak, nefes alan ve yüksek nem emiciliğe sahip liftir. Ciltte serin ve pürüzsüz bir his bırakır.",
    bestFor: "Çorap, iç giyim, pijama, bebek kıyafetleri, yazlık tişört",
    watchOut: "Kimyasal olarak viskon sınıfındadır; yüksek ısıda çekme ve sık sürtünmede hafif tüylenme yapabilir.",
  },
  {
    id: "acetate",
    name: "Asetat / Triasetat",
    englishNames: ["Acetate", "Triacetate", "Acetat", "AC", "CTA"],
    origin: "semi_synthetic",
    originLabel: "Yarı Sentetik (Selüloz)",
    breathability: 3,
    pillingResistance: 4,
    summary:
      "Selüloz esterinden üretilen, parlak ve ipeksi görünümlü liftir. Formunu ve pilisini iyi korur, kırışmaya karşı dirençlidir.",
    bestFor: "Abiye elbise, ceket astarı, saten etek, resmi giyim",
    watchOut: "Yüksek ütü ısısında eriyebilir ve aseton/parfüm gibi çözücülere karşı hassastır; kuru temizleme tercih edilir.",
  },

  // --- SENTETİK LİFLER ---
  {
    id: "polyester",
    name: "Polyester",
    englishNames: ["Polyester", "Poliéster", "Poliestere", "PES", "PL"],
    origin: "synthetic",
    originLabel: "Sentetik",
    breathability: 2,
    pillingResistance: 3,
    summary:
      "Çok dayanıklı, kırışmayan ve hızlı kuruyan bir liftir. Dış giyim, teknik spor ürünleri ve pileli tasarımlarda yüksek performans sunar.",
    bestFor: "Yağmurluk, mont, spor/aktif giyim, pileli etek",
    watchOut: "Günlük tişört ve yazlık gömlekte hava geçirgenliği düşük olduğundan terletme ve koku yapabilir.",
  },
  {
    id: "recycled_polyester",
    name: "Geri Dönüştürülmüş Polyester",
    englishNames: ["Recycled Polyester", "rPET"],
    origin: "synthetic",
    originLabel: "Sentetik (Geri Dönüşüm)",
    breathability: 2,
    pillingResistance: 3,
    summary:
      "PET şişe veya tekstil atıklarından geri kazanılan polyesterdir. Çevresel ayak izini azaltır; teknik dayanıklılık açısından standart polyestere yakındır.",
    bestFor: "Outdoor mont, polar, teknik spor giyim, çanta ve astarlar",
    watchOut: "Kullanım konforu standart polyesterle aynıdır; yazlık üst giyimde terletme riski devam eder.",
  },
  {
    id: "polyamide",
    name: "Poliamid (Naylon)",
    englishNames: ["Polyamide", "Nylon", "Poliamida", "PA"],
    origin: "synthetic",
    originLabel: "Sentetik",
    breathability: 2,
    pillingResistance: 4,
    summary:
      "Aşınmaya en dayanıklı sentetik liflerden biridir. Polyestere göre daha yumuşak dokuludur; yün kazaklara %15–20 eklendiğinde ürünün ömrünü uzatır.",
    bestFor: "Şişme mont, mayo, spor tayt, çorap, dayanıklı dış giyim",
    watchOut: "Yüksek ütü ısısında eriyebilir; doğrudan sıcak ütü temasından kaçının.",
  },
  {
    id: "acrylic",
    name: "Akrilik",
    englishNames: ["Acrylic", "Acryl", "Acrílico", "Acrilico", "PAN", "PC"],
    origin: "synthetic",
    originLabel: "Sentetik",
    breathability: 1,
    pillingResistance: 1,
    summary:
      "Yünün ekonomik alternatifi olarak üretilir. İlk dokunuşta yumuşak görünse de nefes almaz, elektriklenir ve kısa sürede tüylenir.",
    bestFor: "Ekonomik aksesuarlar, nadiren giyilen dış parçalar",
    watchOut: "%100 akrilik kazaklar birkaç giyimde yoğun boncuklanma yapar ve kapalı alanda hızla terletir.",
  },
  {
    id: "elastane",
    name: "Elastan",
    englishNames: ["Elastane", "Elasthan", "Spandex", "EA", "EL"],
    origin: "synthetic",
    originLabel: "Sentetik (Esnek)",
    breathability: 2,
    pillingResistance: 4,
    summary:
      "Kumaşa yüksek esneklik ve toparlanma (form koruma) kazandıran jenerik poliüretan esaslı liftir. Genellikle diğer liflere %1–5 oranında karıştırılır.",
    bestFor: "Jean, spor giyim, iç giyim, dar kesim gömlek ve pantolon",
    watchOut: "Kurutma makinesi, yüksek ısı ve yumuşatıcı elastan lifini kırarak kumaşta sarkma (diz/dirsek izi) oluşturur.",
  },
  {
    id: "polyurethane",
    name: "Poliüretan (Suni Deri / Kaplama)",
    englishNames: ["Polyurethane", "PU", "Poliuretano"],
    origin: "synthetic",
    originLabel: "Sentetik (Kaplama)",
    breathability: 1,
    pillingResistance: 4,
    summary:
      "Suni deri ceket, pantolon ve su geçirmez teknik dış giyim kaplamalarında kullanılan polimer malzemedir. Rüzgârı ve suyu keser.",
    bestFor: "Suni deri ceket, yağmurluk kaplaması, dış giyim detayları",
    watchOut: "Hava geçirgenliği çok düşüktür; makinede sıcak yıkama ve ütü kaplamada soyulma ve çatlamaya yol açar.",
  },
  {
    id: "polypropylene",
    name: "Polipropilen",
    englishNames: ["Polypropylene", "PP"],
    origin: "synthetic",
    originLabel: "Sentetik (Teknik)",
    breathability: 4,
    pillingResistance: 3,
    summary:
      "Suyu hiç emmeyen (hidrofobik) ve nemi anında dış katmana aktaran ultra hafif teknik liftir. Kış sporları termal içliklerinde öne çıkar.",
    bestFor: "Termal içlik, kayak/doğa sporları katmanları, teknik spor çorapları",
    watchOut: "Erime noktası çok düşüktür; kesinlikle ütülenmemeli ve kurutma makinesine atılmamalıdır.",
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
    engineerTip: "Viskon, modal, lyocell ve ince örme ürünlerde çekmeyi önleyen en güvenli ayardır.",
  },
  {
    id: "wash_hand",
    group: "Yıkama",
    iconKey: "wash_hand",
    code: "ELDE",
    title: "Yalnızca Elde Yıkama",
    meaning:
      "Makine tamburu kumaşın liflerini bozabilir. Ilık veya soğuk suda çitilemeden, bastırarak yıkayın.",
    engineerTip: "Kaşmir, yün, ipek ve kupro ürünlerde soğuk suda hassas bakım ömrü iki katına çıkarır.",
  },
  {
    id: "no_tumble_dry",
    group: "Kurutma",
    iconKey: "no_tumble_dry",
    code: "YOK",
    title: "Kurutma Makinesine Atılmaz",
    meaning:
      "Kare içinde çarpılı daire: Isılı tambur kurutma kumaşı çeker, tüylendirir veya elastanını bozar.",
    engineerTip: "Kıyafet ömrünü en çok kısaltan hata bu sembolü görmezden gelmektir.",
  },
  {
    id: "flat_dry",
    group: "Kurutma",
    iconKey: "flat_dry",
    code: "SER",
    title: "Sererek (Düz Zeminde) Kurutun",
    meaning:
      "Kare içinde yatay çizgi: Islak ağırlıkla askıda sarkmaması için havlu üzerine sererek kurutulmalıdır.",
    engineerTip: "Triko, yün/kaşmir kazak ve ağır örme hırkalarda omuz izi ve uzamayı önler.",
  },
  {
    id: "iron_low",
    group: "Ütüleme",
    iconKey: "iron_low",
    code: "110°C",
    title: "Düşük Isıda Ütüleme",
    meaning:
      "Tek noktalı ütü: Buharsız veya çok düşük ısıda (max 110°C) ütüleyin.",
    engineerTip: "Akrilik, poliamid, polyester, asetat ve elastan karışımlarında parlama/erime riskini engeller.",
  },
  {
    id: "no_bleach",
    group: "Ağartıcı",
    iconKey: "no_bleach",
    code: "YASAK",
    title: "Ağartıcı / Çamaşır Suyu Kullanılmaz",
    meaning:
      "Üzeri çarpılı üçgen: Klorlu veya oksijenli ağartıcılar lif yapısını yakar ve rengi bozar.",
    engineerTip: "Özellikle yün, ipek ve elastan içeren parçalarda optik parlatıcıdan da uzak durun.",
  },
  {
    id: "dry_clean_p",
    group: "Kuru Temizleme",
    iconKey: "dry_clean",
    code: "P",
    title: "Profesyonel Kuru Temizleme (P)",
    meaning:
      "Daire içinde P harfi: Su yerine özel solvent ile profesyonel temizleme önerilir.",
    engineerTip: "Astarlı kaban, blazer ceket, kupro astarlı ve yapısal omuzlu dış giyimlerde formu korur.",
  },
];
