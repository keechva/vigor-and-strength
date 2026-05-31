export type AddonKey =
  | "venik"
  | "scrub"
  | "aroma"
  | "sound"
  | "tea"
  | "tactile"
  | "four_hands";

export const ADDON_LABELS: Record<AddonKey, string> = {
  venik: "веник",
  scrub: "скрабирование",
  aroma: "ароматерапия",
  sound: "звукотерапия",
  tea: "чай",
  tactile: "работа с телом после пара",
  four_hands: "в четыре руки",
};

export const ADDON_TOOLTIPS: Record<AddonKey, string> = {
  venik: "Берёза, дуб, эвкалипт, хвоя. Выбираем заранее или на месте.",
  scrub: "Соль или кофе. На прогретой коже эффект иной.",
  aroma: "Эфирные масла на камни — пар приобретает характер.",
  sound: "Поющие чаши в паузах между заходами.",
  tea: "Сборы своего приготовления — согревающие или восстанавливающие.",
  tactile:
    "Тактильное восстановление. После пара мышцы и кожа отзываются иначе.",
  four_hands:
    "Два мастера работают одновременно — другой уровень глубины.",
};

export type PriceRange = { min: number; max: number };

export const ADDON_PRICES: Record<AddonKey, PriceRange> = {
  venik: { min: 500, max: 800 },
  scrub: { min: 700, max: 1200 },
  aroma: { min: 400, max: 700 },
  sound: { min: 800, max: 1500 },
  tea: { min: 300, max: 600 },
  tactile: { min: 1500, max: 3000 },
  four_hands: { min: 2500, max: 4500 },
};

export const BASE_PARENIE_PRICE: PriceRange = { min: 3500, max: 5000 };

export type ProgramKey =
  | "klassika"
  | "vosstanovlenie"
  | "sensornaya"
  | "intensiv"
  | "polny_relaks"
  | "kompaniya";

export type Program = {
  key: ProgramKey;
  name: string;
  desc: string;
  composition: AddonKey[];
  defaultPeople?: number;
  price: PriceRange;
};

export const PROGRAMS: Program[] = [
  {
    key: "klassika",
    name: "Знакомство",
    desc: "Для тех, кто впервые. Спокойное парение и чай — без лишних слоёв, чтобы понять, как вам подходит.",
    composition: ["venik", "tea"],
    defaultPeople: 1,
    price: { min: 4500, max: 6500 },
  },
  {
    key: "vosstanovlenie",
    name: "Восстановление",
    desc: "Когда тело устало и нужно его отпустить. После плотной недели, дальней дороги или тяжёлой тренировки.",
    composition: ["scrub", "tactile", "tea"],
    defaultPeople: 1,
    price: { min: 6500, max: 10000 },
  },
  {
    key: "sensornaya",
    name: "Сенсорная",
    desc: "Когда хочется не телесной нагрузки, а ощущения момента. С ароматами и звуком — без интенсивной работы с телом.",
    composition: ["aroma", "sound"],
    defaultPeople: 1,
    price: { min: 5500, max: 8000 },
  },
  {
    key: "intensiv",
    name: "Интенсив",
    desc: "Когда обычной бани мало. Два мастера работают одновременно — это короче по времени и глубже по эффекту.",
    composition: ["tactile", "four_hands"],
    defaultPeople: 1,
    price: { min: 7500, max: 12000 },
  },
  {
    key: "polny_relaks",
    name: "Не торопиться",
    desc: "Когда хочется выключиться полностью. Всё включено, без счёта времени — от двух часов и больше.",
    composition: ["venik", "scrub", "aroma", "sound", "tea", "tactile"],
    price: { min: 12000, max: 18000 },
  },
  {
    key: "kompaniya",
    name: "Компанией",
    desc: "Для дней рождения, мальчишников, корпоративов, сборов после походов. До пятнадцати человек, программу подстраиваем под группу.",
    composition: [],
    defaultPeople: 10,
    price: { min: 4000, max: 6000 },
  },
];

export const BANYA_APPLY_EVENT = "banya:apply";

export type BanyaApplyDetail = {
  direction: "Баня";
  message: string;
  program?: string;
  people?: number;
  addons?: string[];
};

export function peopleWord(n: number): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 14) return "человек";
  if (mod10 === 1) return "человек";
  if (mod10 >= 2 && mod10 <= 4) return "человека";
  return "человек";
}

export function formatRub(n: number): string {
  return n.toLocaleString("ru-RU") + " ₽";
}
