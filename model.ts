export const rooms = [
  "Гостиная",
  "Кухня",
  "Спальня",
  "Ванная",
  "Прихожая",
  "Детская",
  "Вся квартира",
];
export const finishes = ["Эконом", "Стандарт", "Премиум"];
export const uid = () => crypto.randomUUID();
export type Mode = "Ремонт" | "Переезд";
export type Furniture = { id: string; type: string; x: number; y: number };
export type Item = {
  id: string;
  group: string;
  name: string;
  qty: number;
  unit: string;
  price: number;
  kind: "Материалы" | "Работы";
};
export type Room = {
  id: string;
  type: string;
  w: number;
  h: number;
  finish: number;
  chosen: string[];
  edits: Record<string, Partial<Item>>;
  extra: (Item & { mode: Mode })[];
  furn: Furniture[];
};
export type Project = {
  id: string;
  name: string;
  mode: Mode;
  rooms: Room[];
  budget: number;
  reserve: number;
  currency: string;
  bought: string[];
  shopping: {
    id: string;
    name: string;
    qty: number;
    price: number;
    unit: string;
    group: string;
  }[];
};
type Def = [string, string, string, number, number, string, number];
const repair: Def[] = [
  ["Демонтаж", "Мешки для мусора", "шт.", 0.7, 45, "Демонтаж покрытий", 450],
  [
    "Отделка стен",
    "Краска интерьерная",
    "л",
    0.85,
    730,
    "Подготовка и окраска стен",
    1600,
  ],
  [
    "Напольные покрытия",
    "Ламинат с подложкой",
    "м²",
    1.08,
    1850,
    "Укладка ламината",
    790,
  ],
  [
    "Отделка потолка",
    "Краска для потолка",
    "л",
    0.3,
    590,
    "Отделка потолка",
    690,
  ],
  ["Электрика", "Кабель и фурнитура", "компл.", 0.5, 920, "Электромонтаж", 650],
  [
    "Сантехника",
    "Трубы и фитинги",
    "компл.",
    0.25,
    1450,
    "Монтаж сантехники",
    830,
  ],
  [
    "Установка дверей",
    "Дверной блок",
    "шт.",
    0.055,
    13500,
    "Установка дверей",
    290,
  ],
  [
    "Мебель и освещение",
    "Мебель и светильники",
    "компл.",
    0.055,
    45000,
    "Сборка и подключение",
    320,
  ],
  [
    "Вывоз строительного мусора",
    "Упаковка для вывоза",
    "шт.",
    0.5,
    80,
    "Вывоз мусора",
    280,
  ],
];
const moving: Def[] = [
  [
    "Упаковочные материалы",
    "Картонные коробки",
    "шт.",
    1.2,
    140,
    "Упаковка вещей",
    190,
  ],
  ["Аренда транспорта", "Топливо", "л", 0.5, 65, "Аренда фургона", 450],
  [
    "Услуги грузчиков",
    "Рабочие перчатки",
    "пара",
    0.1,
    150,
    "Погрузка и разгрузка",
    350,
  ],
  [
    "Разборка и сборка мебели",
    "Крепёж",
    "компл.",
    0.2,
    270,
    "Сборка мебели",
    390,
  ],
  ["Уборка помещения", "Чистящие средства", "компл.", 0.11, 650, "Уборка", 230],
  [
    "Дополнительные расходы",
    "Расходные материалы",
    "компл.",
    0.1,
    490,
    "Дополнительные услуги",
    100,
  ],
];
export const defs = (mode: Mode) => (mode === "Ремонт" ? repair : moving);
export const round = (n: number) => Math.round(n * 100) / 100;
export const area = (r: Room) => round(r.w * r.h);
export function makeRoom(type = rooms[0]): Room {
  return {
    id: uid(),
    type,
    w: 5,
    h: 3.6,
    finish: 1,
    chosen: [...repair.slice(0, 5), ...moving.slice(0, 3)].map((d) => d[0]),
    edits: {},
    extra: [],
    furn: [],
  };
}
export function demo(): Project {
  return {
    id: uid(),
    name: "Моя квартира",
    mode: "Ремонт",
    rooms: [makeRoom()],
    budget: 2400,
    reserve: 10,
    currency: "$",
    bought: [],
    shopping: [],
  };
}
// Fixed conversion for the demo catalog and the one-time upgrade of ruble projects.
const demoDollars = (rubles: number) => round(rubles / 100);
export function items(r: Room, mode: Mode, currency: string): Item[] {
  const catalogPrice = currency === "$" ? demoDollars : Math.round;
  return defs(mode)
    .filter((d) => r.chosen.includes(d[0]))
    .flatMap(([group, mat, unit, factor, price, work, rate]) =>
      [true, false].map((m) => {
        const qty = m
          ? unit === "м²" || unit === "л"
            ? round(area(r) * factor)
            : Math.ceil(area(r) * factor)
          : area(r);
        const id = r.id + group + (m ? "m" : "w");
        return {
          id,
          group,
          name: m ? mat : work,
          qty,
          unit: m ? unit : "м²",
          kind: m ? ("Материалы" as const) : ("Работы" as const),
          price: catalogPrice(
            (m ? price : rate) *
              (mode === "Ремонт" ? [0.72, 1, 1.65][r.finish] : 1),
          ),
          ...r.edits[id],
        };
      }),
    )
    .concat(
      mode === "Ремонт" && r.chosen.includes("Отделка стен")
        ? [
            {
              id: r.id + "tool",
              group: "Отделка стен",
              kind: "Материалы" as const,
              name: "Валик и малярная ванночка",
              qty: 1,
              unit: "компл.",
              price: catalogPrice(480),
              ...r.edits[r.id + "tool"],
            },
          ]
        : [],
    )
    .concat(
      r.extra
        .filter((e) => e.mode === mode)
        .map((e) => ({ ...e, ...r.edits[e.id] })),
    );
}
export const amount = (r: Item) => round(r.price * r.qty);
export const num = (n: number, d = 0) =>
  n.toLocaleString("ru-RU", { maximumFractionDigits: d });
const legacyStorage = "metrazh-projects-v1";
export const storage = "metrazh-projects-v2";
function migrateCurrency(p: Project): Project {
  if (p.currency !== "₽") return p;
  const convertPrice = <T extends { price?: number }>(item: T): T =>
    item.price === undefined ? item : { ...item, price: demoDollars(item.price) };
  return {
    ...p,
    currency: "$",
    budget: demoDollars(p.budget),
    shopping: p.shopping.map(convertPrice),
    rooms: p.rooms.map((room) => ({
      ...room,
      edits: Object.fromEntries(
        Object.entries(room.edits).map(([id, edit]) => [id, convertPrice(edit)]),
      ),
      extra: room.extra.map(convertPrice),
    })),
  };
}
export function restore(): Project[] {
  try {
    const saved = localStorage.getItem(storage);
    const p = JSON.parse(saved ?? localStorage.getItem(legacyStorage) ?? "[]");
    if (
      Array.isArray(p) &&
      p.length &&
      p.every((v) => v.rooms?.length && v.id && Array.isArray(v.shopping))
    )
      return saved ? p : p.map(migrateCurrency);
  } catch {}
  return [demo()];
}
