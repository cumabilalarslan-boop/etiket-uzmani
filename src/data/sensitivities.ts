import type { UserSensitivityId, UserSensitivityOption } from "@/types/analysis";

export const USER_SENSITIVITIES: UserSensitivityOption[] = [
  {
    id: "sensitive_skin",
    label: "Hassas Cilt",
    shortHint: "Kaşıntı ve sentetik tahriş uyarısı",
    aiPromptHint:
      "Kullanıcının cildi hassas: kaba yün, yüksek akrilik, sert polyester veya kaşıntı/tahriş yapabilecek lifler varsa açıkça uyar; pamuk, modal, bambu/lyocell gibi ten dostu lifleri öne çıkar.",
  },
  {
    id: "sweat_prone",
    label: "Çok Terlerim",
    shortHint: "Nefes alabilirlik öncelikli",
    aiPromptHint:
      "Kullanıcı çabuk terliyor: hava geçirgenliği düşük polyester, akrilik ve naylon oranlarını daha sert değerlendir; terletme ve koku riskini mutlaka vurgula.",
  },
  {
    id: "no_iron",
    label: "Ütü Sevmem",
    shortHint: "Kırışma ve bakım uyarısı",
    aiPromptHint:
      "Kullanıcı ütü yapmayı sevmiyor: %100 keten, saf viskon veya yoğun kırışan dokumalarda ütü zahmetini açıkça belirt; kolay bakım sunan dengeli karışımları olumlu not et.",
  },
  {
    id: "baby_kids",
    label: "Bebek / Çocuk İçin",
    shortHint: "Doğal lif ve güvenlik odağı",
    aiPromptHint:
      "Ürün bebek veya çocuk için değerlendiriliyor: yüksek doğal lif oranı (pamuk, organik pamuk, modal), düşük tüylenme ve terletmeme en kritik kriterdir; yüksek sentetik oranında puanı belirgin kır.",
  },
];

export const SENSITIVITY_MAP: Record<UserSensitivityId, UserSensitivityOption> =
  USER_SENSITIVITIES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<UserSensitivityId, UserSensitivityOption>
  );

export const VALID_SENSITIVITY_IDS = USER_SENSITIVITIES.map((s) => s.id) as [
  UserSensitivityId,
  ...UserSensitivityId[],
];

export const SENSITIVITIES_STORAGE_KEY = "label_hunter_sensitivities_v1";
