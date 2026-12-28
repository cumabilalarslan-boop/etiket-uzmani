import type { GarmentCategory, GarmentCategoryId } from "@/types/analysis";

export const GARMENT_CATEGORIES: GarmentCategory[] = [
  {
    id: "tshirt_shirt",
    label: "Tişört / Gömlek",
    shortLabel: "Tişört / Gömlek",
    description: "Günlük üst giyim, doğrudan ten teması",
    aiContextHint:
      "Doğrudan tene temas eden günlük üst giyimdir. Nefes alabilirlik, nem emicilik ve terletmeme en kritik kriterdir. Yüksek sentetik (polyester/akrilik) oranı sıcak havalarda terletme ve koku yaptığı için ciddi puan kırılmalıdır.",
  },
  {
    id: "knitwear",
    label: "Kazak / Triko",
    shortLabel: "Kazak / Triko",
    description: "Örme üst giyim, sıcaklık ve tüylenme hassasiyeti",
    aiContextHint:
      "Örme triko/kazak grubudur. Tüylenme (boncuklanma) direnci, ısı yalıtımı, kaşındırmama ve yıkama sonrası form koruma kritiktir. %100 akrilik çabuk tüylenir ve nefes almaz; yün/kaşmir/pamuk karışımları veya az miktar poliamid (dayanım için %15-20) dengeli değerlendirilmelidir.",
  },
  {
    id: "pants_jeans",
    label: "Pantolon / Jean",
    shortLabel: "Pantolon / Jean",
    description: "Alt giyim, aşınma ve diz izi dayanımı",
    aiContextHint:
      "Alt giyim ve denim grubudur. Sürtünme dayanımı, diz yapmama ve hareket rahatlığı önemlidir. Jean'de %98-99 pamuk + %1-2 elastan idealdir; kumaş pantolonda yün/viskon/polyester karışımı kırışma direnci sağlayabilir.",
  },
  {
    id: "coat_jacket",
    label: "Mont / Kaban",
    shortLabel: "Mont / Kaban",
    description: "Dış giyim, rüzgar, yağmur ve ısı koruması",
    aiContextHint:
      "Dış giyimdir. Yağmurluk, şişme mont veya trençkotta polyester/poliamid su iticilik, rüzgar kesme ve dayanıklılık açısından ÇOK OLUMLUDUR. Kaşe kabanlarda ise yüksek yün oranı (%60+) sıcaklık ve uzun ömür için değerlidir; %100 polyester kaban çabuk tüylenir ve ısıtmaz.",
  },
  {
    id: "activewear",
    label: "Spor / Aktif Giyim",
    shortLabel: "Spor / Aktif",
    description: "Antrenman, hızlı kuruma ve esneklik",
    aiContextHint:
      "Performans ve aktif giyimdir. Burada teknik polyester, poliamid (naylon) ve elastan karışımları teri dışarı atma (nem transferi) ve hızlı kuruma sağladığı için İDEALDİR. Tersine %100 pamuk ağır terde ıslak kalıp soğuttuğu için yoğun sporda dezavantajlıdır.",
  },
  {
    id: "underwear_sleepwear",
    label: "İç Giyim / Pijama",
    shortLabel: "İç Giyim / Pijama",
    description: "Uzun süreli ten teması, hijyen ve yumuşaklık",
    aiContextHint:
      "Gece boyu veya gün boyu doğrudan hassas ciltle temas eder. Pamuk, modal, bambu viskon veya ipek gibi doğal/yarı sentetik nefes alan lifler yüksek puan almalıdır. Yüksek polyester oranı cilt sağlığı ve terleme açısından düşük puan almalıdır.",
  },
  {
    id: "baby_kids",
    label: "Bebek / Çocuk",
    shortLabel: "Bebek / Çocuk",
    description: "Hassas cilt, güvenlik ve sık yıkama dayanımı",
    aiContextHint:
      "Bebek ve çocuk giyimidir. Cilt hassasiyeti, nefes alabilirlik, alerji/tahriş riski düşük doğal lifler (özellikle %100 pamuk, organik pamuk, müslin) ve sık yıkanabilirlik en yüksek önceliktir. Sentetik ağırlıklı kumaşlara karşı katı olunmalıdır.",
  },
  {
    id: "other",
    label: "Diğer",
    shortLabel: "Diğer",
    description: "Elbise, şal, ev tekstili veya genel ürün",
    aiContextHint:
      "Genel tekstil ürünüdür. Lif kalitesini, kullanım ömrünü, bakım kolaylığını ve kumaş dengesini genel tekstil mühendisliği standartlarına göre değerlendir.",
  },
];

export const CATEGORY_MAP: Record<GarmentCategoryId, GarmentCategory> =
  GARMENT_CATEGORIES.reduce(
    (acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    },
    {} as Record<GarmentCategoryId, GarmentCategory>
  );
