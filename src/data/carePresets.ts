export interface QuickOption {
  id: string;
  label: string;
  emoji: string;
}

export const STAIN_PRESETS: QuickOption[] = [
  { id: "kahve_cay", label: "Kahve / Çay", emoji: "☕" },
  { id: "yag_sos", label: "Yağ / Yemek Sosu", emoji: "🫒" },
  { id: "makyaj_ruj", label: "Ruj / Fondöten", emoji: "💄" },
  { id: "kan", label: "Kan", emoji: "🩸" },
  { id: "meyve_sarap", label: "Nar / Şarap / Meyve", emoji: "🍷" },
  { id: "ter_deodorant", label: "Ter / Deodorant", emoji: "💧" },
  { id: "murekkep", label: "Mürekkep / Kalem", emoji: "🖊️" },
  { id: "cimen_camur", label: "Çimen / Çamur", emoji: "🌿" },
  { id: "oje", label: "Oje", emoji: "💅" },
  { id: "cikolata_sut", label: "Çikolata / Süt", emoji: "🍫" },
];

export const FABRIC_PRESETS: QuickOption[] = [
  { id: "pamuk", label: "Pamuk / Tişört", emoji: "👕" },
  { id: "keten", label: "Keten", emoji: "🌾" },
  { id: "yun_kasmir", label: "Yün / Kaşmir", emoji: "🧶" },
  { id: "ipek_saten", label: "İpek / Saten", emoji: "✨" },
  { id: "viskon_modal", label: "Viskon / Modal", emoji: "👗" },
  { id: "kot_denim", label: "Kot (Denim)", emoji: "👖" },
  { id: "polyester_spor", label: "Polyester / Spor", emoji: "🏃" },
  { id: "asetat", label: "Asetat / Astar", emoji: "🧥" },
  { id: "bilmiyorum", label: "Emin değilim", emoji: "🤷" },
];

export const COLOR_PRESETS: Array<{ id: string; label: string; dot: string }> = [
  { id: "Beyaz", label: "Beyaz", dot: "#FFFFFF" },
  { id: "Açık / Pastel", label: "Açık / Pastel", dot: "#F3E5D8" },
  { id: "Renkli / Desenli", label: "Renkli / Desenli", dot: "#D95338" },
  { id: "Koyu / Siyah", label: "Koyu / Siyah", dot: "#22252A" },
];

export const LAUNDRY_QUICK_ITEMS: Array<{
  label: string;
  color: string;
  fabric: string;
  emoji: string;
}> = [
  { label: "Beyaz pamuk tişört", color: "Beyaz", fabric: "Pamuk", emoji: "👕" },
  { label: "Koyu kot pantolon", color: "Koyu / Siyah", fabric: "Kot (Denim)", emoji: "👖" },
  { label: "Yün / Triko kazak", color: "Açık / Pastel", fabric: "Yün / Triko", emoji: "🧶" },
  { label: "Kırmızı / Koyu bluz", color: "Renkli / Desenli", fabric: "Viskon", emoji: "👚" },
  { label: "Saten / İpek gömlek", color: "Açık / Pastel", fabric: "İpek / Saten", emoji: "✨" },
  { label: "Spor tayt / forma", color: "Koyu / Siyah", fabric: "Polyester / Elastan", emoji: "🏃" },
  { label: "Banyo havlusu", color: "Beyaz", fabric: "Pamuk Havlu", emoji: "🛁" },
  { label: "Siyah sweatshirt", color: "Koyu / Siyah", fabric: "Pamuk / Polar", emoji: "🧥" },
];
