# BanyaConfiguratorE (паттерн «Шеф + свобода») — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Параллельная реализация конфигуратора /banya по паттерну E — две колонки (готовые программы слева / своя сборка справа) с переключаемыми через две константы режимами раскрытия деталей и подсказок. Старый `BanyaConfigurator.tsx` нетронут — можно сравнить и откатиться.

**Architecture:** Новый `app/_components/banya/BanyaConfiguratorE.tsx` ("use client"). Общие данные (PROGRAMS, ADDON_LABELS, ADDON_TOOLTIPS, ADDON_PRICES, PROGRAM_PRICES, peopleWord, BANYA_APPLY_EVENT) выносим в `app/_lib/data/banya-addons.ts` чтобы не дублировать со старым конфигуратором; старый конфигуратор импортирует те же символы оттуда. Две точки настройки наверху файла E — `DETAILS_MODE` ("inline" | "popup" | "none") и `TOOLTIP_MODE` ("hover" | "click" | "both"). Цена считается как вилка `[min, max]` в `₽`, рассчитывается из захардкоженных значений в `banya-addons.ts`. Все стили — отдельный блок `.banya-config-e*` в `globals.css`.

**Tech Stack:** Next.js 14, TypeScript, React client component, vanilla CSS Grid/Flex, без новых зависимостей.

---

## Файловая структура

```
app/_lib/data/banya-addons.ts            [CREATE]  PROGRAMS, ADDON_LABELS, ADDON_TOOLTIPS, цены, типы, peopleWord, BANYA_APPLY_EVENT
app/_components/banya/BanyaConfigurator.tsx [MODIFY] импорт из banya-addons.ts, удалить локальные дубликаты
app/_components/banya/BanyaConfiguratorE.tsx [CREATE] новый компонент, паттерн E
app/banya/page.tsx                        [MODIFY]  заменить рендер на BanyaConfiguratorE
app/globals.css                           [MODIFY]  добавить блок .banya-config-e*
```

## Тестирование

Тестов как кода нет. Верификация на каждом этапе:
- `npx tsc --noEmit` — без ошибок типов.
- `npm run build` — собирается.
- Локально `npm run dev` — страница `/banya` рендерится, все три значения `DETAILS_MODE` и три значения `TOOLTIP_MODE` переключаются вручную и работают.

## Цены (захардкожены)

```
парение (базовое):         3500–5000 ₽
веник:                      500–800
скрабирование:              700–1200
ароматерапия:               400–700
звукотерапия:               800–1500
чай:                        300–600
работа с телом после пара:  1500–3000
в четыре руки:              2500–4500

программы (вилка за 1 человека):
знакомство:           4500–6500
восстановление:       6500–10000
сенсорная:            5500–8000
интенсив:             7500–12000
не торопиться:        12000–18000
компанией (× people): 4000–6000
```

«Компанией» масштабируется на `people`. Остальные программы — `× max(1, people)` (с минимумом из конкретного блока программы, чтобы не уходить ниже базы; используем `min*people` и `max*people`). Если выбрана программа — корзина показывает её вилку (умноженную на people). Если программа не выбрана — корзина суммирует базовое парение + цены выбранных допников, умножаем на people.

## Решения по неоднозначностям (зафиксировано)

- **Иконка ⓘ в режиме `TOOLTIP_MODE === "hover"` на мобильном** — иконку скрываем медиа-запросом (`@media (hover: none)`), тултип на мобиле в hover-режиме недоступен (как сказано в задании).
- **Кнопка «Подробнее →»** показывается только при `DETAILS_MODE === "popup"`.
- **Модалка popup** — закрывается по Escape и клику на backdrop. Внутри: фото-плейсхолдер 16:9, h2 названия, desc, состав, кнопка «Выбрать»/«Снять выбор», крестик.
- **Inline-раскрытие** — раскрывается только под активной карточкой; повторный клик по той же карточке — снимает выбор и закрывает блок.
- **Фото-плейсхолдер** — пустой div с `aspect-ratio: 16/9`, фон `var(--warm-deep)` с лёгким `opacity: .18`, в центре подпись «фото · 16:9» мелким моноширинным текстом.
- **Корзина «Ваш состав»** — на мобилке/десктопе всегда снизу под обеими колонками (отдельная секция, не внутри grid).
- **Тригернутая заявка** — переиспользуем `BANYA_APPLY_EVENT` (выезжает к `#contact`).

---

## Task 1 — Выделить общие данные в `banya-addons.ts`

**Files:**
- Create: `app/_lib/data/banya-addons.ts`
- Modify: `app/_components/banya/BanyaConfigurator.tsx`

### Step 1.1 — Создать `app/_lib/data/banya-addons.ts`

- [ ] Создать файл со следующим содержимым:

```ts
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
```

### Step 1.2 — Переписать `BanyaConfigurator.tsx` под импорт

- [ ] Удалить локальные объявления `ADDON_LABELS`, `ADDON_TOOLTIPS`, `Program`, `PROGRAMS`, `BANYA_APPLY_EVENT`, `BanyaApplyDetail`, функцию `peopleWord`. Заменить шапку файла на:

```tsx
"use client";

import { useState } from "react";
import {
  ADDON_LABELS,
  ADDON_TOOLTIPS,
  PROGRAMS,
  BANYA_APPLY_EVENT,
  type BanyaApplyDetail,
  peopleWord,
} from "@/app/_lib/data/banya-addons";
```

- [ ] Re-export для совместимости (если где-то импортируется из старого пути):

```tsx
export { BANYA_APPLY_EVENT } from "@/app/_lib/data/banya-addons";
export type { BanyaApplyDetail } from "@/app/_lib/data/banya-addons";
```

- [ ] Убедиться что компонент всё ещё рендерится и логика та же. `tsx` JSX блока не менялся — только источник данных.

### Step 1.3 — Проверка типов

- [ ] Запустить `npx tsc --noEmit`. Ожидание: ноль ошибок.

### Step 1.4 — Коммит

```bash
git add app/_lib/data/banya-addons.ts app/_components/banya/BanyaConfigurator.tsx
git commit -m "refactor: вынести данные конфигуратора бани в app/_lib/data/banya-addons.ts"
```

---

## Task 2 — Каркас `BanyaConfiguratorE.tsx` (без раскрытия деталей и тултипов)

**Files:**
- Create: `app/_components/banya/BanyaConfiguratorE.tsx`

### Step 2.1 — Создать компонент с двумя константами и базовой раскладкой

- [ ] Создать файл `app/_components/banya/BanyaConfiguratorE.tsx`:

```tsx
"use client";

import { useState, useEffect, useRef } from "react";
import {
  ADDON_LABELS,
  ADDON_TOOLTIPS,
  ADDON_PRICES,
  BASE_PARENIE_PRICE,
  PROGRAMS,
  BANYA_APPLY_EVENT,
  type BanyaApplyDetail,
  type AddonKey,
  type ProgramKey,
  peopleWord,
  formatRub,
} from "@/app/_lib/data/banya-addons";

// === ТОЧКИ НАСТРОЙКИ ===

// Как раскрывать детали программы при клике на карточку:
// "inline" — выбирает программу И раскрывает блок с составом ниже карточки
// "popup"  — выбор отдельной кнопкой, "Подробнее" открывает модалку
// "none"   — клик сразу выбирает, детали нигде не показываются
const DETAILS_MODE: "inline" | "popup" | "none" = "inline";

// Как вызывается тултип у допника:
// "hover" — только наведение курсором (десктоп-only)
// "click" — клик по иконке-инфо ⓘ
// "both"  — оба варианта (hover + click)
const TOOLTIP_MODE: "hover" | "click" | "both" = "both";

// === КОМПОНЕНТ ===

export function BanyaConfiguratorE() {
  const [program, setProgram] = useState<ProgramKey | "">("");
  const [people, setPeople] = useState(1);
  const [addons, setAddons] = useState<AddonKey[]>([]);
  const [openDetails, setOpenDetails] = useState<ProgramKey | null>(null);
  const [popupKey, setPopupKey] = useState<ProgramKey | null>(null);
  const [openTooltip, setOpenTooltip] = useState<AddonKey | null>(null);

  function selectProgram(key: ProgramKey) {
    if (program === key) {
      setProgram("");
      setAddons([]);
      setOpenDetails(null);
      return;
    }
    const p = PROGRAMS.find((x) => x.key === key);
    if (!p) return;
    setProgram(key);
    setAddons([...p.composition]);
    if (p.defaultPeople) setPeople(p.defaultPeople);
    if (DETAILS_MODE === "inline") setOpenDetails(key);
  }

  function toggleAddon(key: AddonKey) {
    setAddons((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  }

  function changePeople(delta: number) {
    setPeople((p) => Math.max(1, Math.min(15, p + delta)));
  }

  function priceRange(): { min: number; max: number } {
    const peopleMul = Math.max(1, people);
    if (program) {
      const p = PROGRAMS.find((x) => x.key === program);
      if (p) {
        return {
          min: p.price.min * peopleMul,
          max: p.price.max * peopleMul,
        };
      }
    }
    let min = BASE_PARENIE_PRICE.min;
    let max = BASE_PARENIE_PRICE.max;
    for (const k of addons) {
      min += ADDON_PRICES[k].min;
      max += ADDON_PRICES[k].max;
    }
    return { min: min * peopleMul, max: max * peopleMul };
  }

  function buildSummary(): string {
    const parts: string[] = ["Парение"];
    parts.push(`${people} ${peopleWord(people)}`);
    const prog = PROGRAMS.find((p) => p.key === program);
    if (prog) parts.push(`программа: ${prog.name}`);
    for (const k of addons) {
      if (ADDON_LABELS[k]) parts.push(ADDON_LABELS[k]);
    }
    return parts.join(" · ");
  }

  function handleApply() {
    const detail: BanyaApplyDetail = {
      direction: "Баня",
      message: buildSummary(),
      program: program || undefined,
      people,
      addons: addons.length > 0 ? addons : undefined,
    };
    window.dispatchEvent(new CustomEvent(BANYA_APPLY_EVENT, { detail }));
    const target = document.getElementById("contact");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const { min, max } = priceRange();
  const selectedProgram = PROGRAMS.find((p) => p.key === program);

  return (
    <section
      className="zone warm banya-config-e"
      id="configurator"
      aria-label="Конфигуратор"
    >
      <div className="wrap">
        <div className="meta" style={{ marginBottom: 16 }}>
          Конфигуратор
        </div>
        <h2
          style={{
            fontFamily: "var(--font-serif), serif",
            fontSize: "clamp(40px, 6vw, 86px)",
            lineHeight: 0.98,
            fontWeight: 500,
            margin: "0 0 36px",
            letterSpacing: "-.01em",
          }}
        >
          Соберите вечер
        </h2>

        <div className="banya-config-e__grid">
          {/* Левая колонка */}
          <div className="banya-config-e__col banya-config-e__col--programs">
            <div className="meta banya-config-e__col-meta">
              Готовые программы
            </div>
            <h3 className="banya-config-e__col-title">Шеф рекомендует</h3>
            <p className="banya-config-e__col-hint">
              Выберите программу — допники справа подсветятся под её составом.
            </p>
            {/* карточки рендерятся в Task 3 */}
          </div>

          {/* Правая колонка */}
          <div className="banya-config-e__col banya-config-e__col--custom">
            <div className="meta banya-config-e__col-meta">Соберите сами</div>
            <h3 className="banya-config-e__col-title">Своя комбинация</h3>
            {/* счётчик и допники рендерятся в Task 4 */}
          </div>
        </div>

        {/* Корзина — рендерится в Task 5 */}
      </div>
    </section>
  );
}
```

### Step 2.2 — Проверка типов

- [ ] `npx tsc --noEmit`. Ожидание: ноль ошибок (есть неиспользуемые символы — это нормально, они будут использованы в следующих task'ах. Если TS жалуется на unused — добавить `// eslint-disable-next-line @typescript-eslint/no-unused-vars` к локальным переменным до тех пор пока они не используются, или пропустить шаг и закоммитить «работающий каркас» в конце Task 5).

Если `tsc --noEmit` ругается на unused — пропустить step 2.2 и закоммитить **после** Task 5, когда все символы будут задействованы.

### Step 2.3 — Коммит

```bash
git add app/_components/banya/BanyaConfiguratorE.tsx
git commit -m "feat: каркас BanyaConfiguratorE с двумя точками настройки"
```

---

## Task 3 — Левая колонка: карточки программ + раскрытие деталей

**Files:**
- Modify: `app/_components/banya/BanyaConfiguratorE.tsx`

### Step 3.1 — Добавить рендер списка карточек программ

В разделе `banya-config-e__col--programs` после `<p className="banya-config-e__col-hint">…</p>` вставить:

```tsx
<div className="banya-config-e__programs">
  {PROGRAMS.map((p) => {
    const isActive = program === p.key;
    const isOpen = openDetails === p.key;
    return (
      <div key={p.key} className="banya-config-e__program-wrap">
        <button
          type="button"
          className={`banya-config-e__program${isActive ? " is-active" : ""}`}
          aria-pressed={isActive}
          onClick={() => selectProgram(p.key)}
        >
          <span
            className="banya-config-e__program-photo"
            aria-hidden="true"
          >
            <span>фото · 16:9</span>
          </span>
          <span className="banya-config-e__program-body">
            <span className="banya-config-e__program-name">{p.name}</span>
            <span className="banya-config-e__program-desc">{p.desc}</span>
            {DETAILS_MODE === "popup" && (
              <span
                className="banya-config-e__program-more"
                onClick={(e) => {
                  e.stopPropagation();
                  setPopupKey(p.key);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.stopPropagation();
                    setPopupKey(p.key);
                  }
                }}
              >
                Подробнее →
              </span>
            )}
          </span>
        </button>

        {DETAILS_MODE === "inline" && isOpen && (
          <div className="banya-config-e__program-details">
            <div className="banya-config-e__details-label">Что внутри</div>
            <ul className="banya-config-e__details-list">
              {p.composition.length === 0 ? (
                <li>Базовое парение, подбор под группу</li>
              ) : (
                p.composition.map((k) => <li key={k}>{ADDON_LABELS[k]}</li>)
              )}
            </ul>
            <button
              type="button"
              className="banya-config-e__details-collapse"
              onClick={() => setOpenDetails(null)}
            >
              Свернуть
            </button>
          </div>
        )}
      </div>
    );
  })}
</div>
```

### Step 3.2 — Добавить модалку для `DETAILS_MODE === "popup"`

Перед закрывающим `</section>` добавить:

```tsx
{DETAILS_MODE === "popup" && popupKey && (() => {
  const p = PROGRAMS.find((x) => x.key === popupKey);
  if (!p) return null;
  const isSelected = program === p.key;
  return (
    <div
      className="banya-config-e__modal-backdrop"
      onClick={() => setPopupKey(null)}
      role="presentation"
    >
      <div
        className="banya-config-e__modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="banya-config-e-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="banya-config-e__modal-close"
          aria-label="Закрыть"
          onClick={() => setPopupKey(null)}
        >
          ×
        </button>
        <div className="banya-config-e__modal-photo" aria-hidden="true">
          <span>фото · 16:9</span>
        </div>
        <h2
          id="banya-config-e-modal-title"
          className="banya-config-e__modal-title"
        >
          {p.name}
        </h2>
        <p className="banya-config-e__modal-desc">{p.desc}</p>
        <div className="banya-config-e__details-label">Что внутри</div>
        <ul className="banya-config-e__details-list">
          {p.composition.length === 0 ? (
            <li>Базовое парение, подбор под группу</li>
          ) : (
            p.composition.map((k) => <li key={k}>{ADDON_LABELS[k]}</li>)
          )}
        </ul>
        <button
          type="button"
          className="banya-config-e__modal-cta"
          onClick={() => {
            selectProgram(p.key);
            setPopupKey(null);
          }}
        >
          {isSelected ? "Снять выбор" : "Выбрать эту программу"}
        </button>
      </div>
    </div>
  );
})()}
```

### Step 3.3 — Закрытие модалки по Escape

Внутри `BanyaConfiguratorE` после хуков добавить:

```tsx
useEffect(() => {
  if (!popupKey && openTooltip === null) return;
  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") {
      setPopupKey(null);
      setOpenTooltip(null);
    }
  }
  window.addEventListener("keydown", onKey);
  return () => window.removeEventListener("keydown", onKey);
}, [popupKey, openTooltip]);
```

### Step 3.4 — Проверка типов

- [ ] `npx tsc --noEmit`. Ноль ошибок.

---

## Task 4 — Правая колонка: счётчик и допники с тултипами

**Files:**
- Modify: `app/_components/banya/BanyaConfiguratorE.tsx`

### Step 4.1 — Счётчик

В колонке `banya-config-e__col--custom` после `<h3>` добавить блок счётчика:

```tsx
<div className="banya-config-e__counter-block">
  <div className="banya-config-e__counter-label">Количество человек</div>
  <div className="banya-config-e__counter">
    <button
      type="button"
      aria-label="Меньше"
      onClick={() => changePeople(-1)}
    >
      −
    </button>
    <span className="banya-config-e__count">{people}</span>
    <button
      type="button"
      aria-label="Больше"
      onClick={() => changePeople(1)}
    >
      +
    </button>
  </div>
</div>
```

### Step 4.2 — Список допников с чекбоксами и ⓘ

После счётчика — список:

```tsx
<div className="banya-config-e__addons-block">
  <div className="banya-config-e__addons-label">Допники</div>
  {program && (
    <p className="banya-config-e__addons-hint">
      Подсвечены допники из «{selectedProgram?.name}». Можно убрать или
      добавить.
    </p>
  )}
  <ul className="banya-config-e__addons-list">
    {(Object.keys(ADDON_LABELS) as AddonKey[]).map((key) => {
      const checked = addons.includes(key);
      const showHoverTooltip =
        TOOLTIP_MODE === "hover" || TOOLTIP_MODE === "both";
      const showClickTooltip =
        TOOLTIP_MODE === "click" || TOOLTIP_MODE === "both";
      const isOpenTip = openTooltip === key;
      return (
        <li
          key={key}
          className={`banya-config-e__addon${
            showHoverTooltip ? " has-hover-tooltip" : ""
          }`}
        >
          <label className="banya-config-e__addon-label">
            <input
              type="checkbox"
              checked={checked}
              onChange={() => toggleAddon(key)}
            />
            <span className="banya-config-e__addon-name">
              {ADDON_LABELS[key]}
            </span>
          </label>
          {(showHoverTooltip || showClickTooltip) && (
            <button
              type="button"
              className="banya-config-e__addon-info"
              aria-label={`Подробнее: ${ADDON_LABELS[key]}`}
              aria-expanded={isOpenTip}
              onClick={() =>
                showClickTooltip &&
                setOpenTooltip((cur) => (cur === key ? null : key))
              }
              onMouseEnter={() =>
                TOOLTIP_MODE === "hover" || TOOLTIP_MODE === "both"
                  ? null
                  : null
              }
            >
              ⓘ
            </button>
          )}
          {(showHoverTooltip || (showClickTooltip && isOpenTip)) && (
            <span
              className={`banya-config-e__addon-tooltip${
                isOpenTip ? " is-open" : ""
              }`}
              role="tooltip"
            >
              {ADDON_TOOLTIPS[key]}
            </span>
          )}
        </li>
      );
    })}
  </ul>
</div>
```

### Step 4.3 — Закрытие click-тултипа по клику вне

Использовать тот же `useEffect` что и для Escape (уже добавляет `setOpenTooltip(null)` на Escape). Дополнительно — клик вне:

```tsx
const containerRef = useRef<HTMLDivElement>(null);

useEffect(() => {
  if (openTooltip === null) return;
  function onClick(e: MouseEvent) {
    const t = e.target as Node;
    if (!containerRef.current?.contains(t)) {
      setOpenTooltip(null);
    }
  }
  window.addEventListener("click", onClick);
  return () => window.removeEventListener("click", onClick);
}, [openTooltip]);
```

Обернуть всё содержимое блока `wrap` в `<div ref={containerRef}>` или прокинуть ref на сам `wrap`. Для простоты — обернуть `banya-config-e__grid` в `<div ref={containerRef}>`. Но проще: применить логику внутри списка допников — если клик не по `.banya-config-e__addon`, закрыть. **Решение:** оставить простой вариант — закрытие по Escape и по повторному клику на ту же иконку (без external click). Этого достаточно для прототипа; в задании external-click не требовался. Удалить `useRef` и второй `useEffect`.

### Step 4.4 — Проверка типов и линта

- [ ] `npx tsc --noEmit`. Ноль ошибок.

---

## Task 5 — Корзина с ценой и кнопка заявки

**Files:**
- Modify: `app/_components/banya/BanyaConfiguratorE.tsx`
- Modify: `app/globals.css` (добавим стили в Task 6)

### Step 5.1 — Добавить блок корзины

После `</div>` закрывающего `banya-config-e__grid`, внутри `wrap`, до `</section>`:

```tsx
<div className="banya-config-e__cart">
  <div className="banya-config-e__cart-body">
    <div className="banya-config-e__cart-label">Ваш состав</div>
    <div className="banya-config-e__cart-summary">
      {selectedProgram && (
        <div className="banya-config-e__cart-program">
          {selectedProgram.name}
        </div>
      )}
      {addons.length > 0 && (
        <div className="banya-config-e__cart-addons">
          {addons.map((k) => ADDON_LABELS[k]).join(" · ")}
        </div>
      )}
      <div className="banya-config-e__cart-people">
        × {people} {peopleWord(people)}
      </div>
    </div>
    <div className="banya-config-e__cart-price">
      <span className="banya-config-e__cart-price-label">
        Ориентировочно
      </span>
      <span className="banya-config-e__cart-price-value">
        {formatRub(min)} — {formatRub(max)}
      </span>
    </div>
  </div>
  <button
    type="button"
    className="cta banya-config-e__cart-cta"
    onClick={handleApply}
  >
    Оставить заявку&nbsp;→
  </button>
</div>
```

### Step 5.2 — Проверка типов

- [ ] `npx tsc --noEmit`. Ноль ошибок.

### Step 5.3 — Коммит каркаса с разметкой (если ещё не закоммитили после Task 2)

Если по Step 2.3 был коммит «каркас» — сейчас отдельным коммитом разметка:

```bash
git add app/_components/banya/BanyaConfiguratorE.tsx
git commit -m "feat: разметка BanyaConfiguratorE — программы, допники, корзина"
```

---

## Task 6 — Стили `.banya-config-e*` в `globals.css`

**Files:**
- Modify: `app/globals.css`

### Step 6.1 — Добавить блок стилей в конец `globals.css`

Найти конец файла (или конец блока `BANYA CONFIGURATOR`) и **после** существующих банных стилей добавить:

```css
/* ============ BANYA CONFIGURATOR E ============ */

.banya-config-e .banya-config-e__col-meta {
  margin-bottom: 12px;
}
.banya-config-e__col-title {
  font-family: var(--font-serif), serif;
  font-size: clamp(26px, 3vw, 36px);
  font-weight: 500;
  line-height: 1.1;
  letter-spacing: -.01em;
  margin: 0 0 12px;
}
.banya-config-e__col-hint {
  font-family: var(--font-sans), sans-serif;
  font-style: italic;
  font-size: 14px;
  line-height: 1.5;
  opacity: .7;
  margin: 0 0 24px;
  max-width: 48ch;
}

.banya-config-e__grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 48px;
  margin-bottom: 40px;
}
.banya-config-e__col {
  display: flex;
  flex-direction: column;
}

/* Программы */
.banya-config-e__programs {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.banya-config-e__program-wrap {
  display: flex;
  flex-direction: column;
}
.banya-config-e__program {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 18px;
  padding: 14px;
  border: 1px solid var(--warm-text);
  background: transparent;
  color: inherit;
  cursor: pointer;
  text-align: left;
  transition: background .15s, border-color .15s, color .15s;
  width: 100%;
  font: inherit;
}
.banya-config-e__program:hover {
  background: rgba(0, 0, 0, .04);
  border-color: var(--warm-deep);
}
.banya-config-e__program.is-active {
  background: var(--warm-deep);
  color: var(--warm-bg);
  border-color: var(--warm-deep);
}
.banya-config-e__program-photo {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 16 / 9;
  background: rgba(184, 138, 74, .22);
  color: var(--warm-text);
  font-family: var(--font-mono), ui-monospace, monospace;
  font-size: 11px;
  letter-spacing: .08em;
  text-transform: uppercase;
  opacity: .8;
}
.banya-config-e__program.is-active .banya-config-e__program-photo {
  background: rgba(255, 255, 255, .15);
  color: var(--warm-bg);
}
.banya-config-e__program-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-right: 4px;
}
.banya-config-e__program-name {
  font-family: var(--font-serif), serif;
  font-size: 20px;
  line-height: 1.15;
  font-weight: 500;
}
.banya-config-e__program-desc {
  font-family: var(--font-sans), sans-serif;
  font-size: 13px;
  line-height: 1.5;
  opacity: .85;
}
.banya-config-e__program-more {
  margin-top: 6px;
  font-family: var(--font-mono), ui-monospace, monospace;
  font-size: 11px;
  letter-spacing: .08em;
  text-transform: uppercase;
  opacity: .75;
  cursor: pointer;
}
.banya-config-e__program-more:hover { opacity: 1; }

/* Inline details */
.banya-config-e__program-details {
  border: 1px solid var(--warm-deep);
  border-top: none;
  padding: 18px 18px 14px;
  background: rgba(184, 138, 74, .08);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.banya-config-e__details-label {
  font-family: var(--font-sans), sans-serif;
  font-size: 12px;
  letter-spacing: .14em;
  text-transform: uppercase;
  opacity: .7;
}
.banya-config-e__details-list {
  margin: 0;
  padding: 0 0 0 18px;
  font-family: var(--font-sans), sans-serif;
  font-size: 14px;
  line-height: 1.55;
}
.banya-config-e__details-list li { margin-bottom: 2px; }
.banya-config-e__details-collapse {
  align-self: flex-start;
  background: transparent;
  border: none;
  padding: 0;
  font-family: var(--font-mono), ui-monospace, monospace;
  font-size: 11px;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: inherit;
  cursor: pointer;
  opacity: .7;
  margin-top: 4px;
}
.banya-config-e__details-collapse:hover { opacity: 1; }

/* Modal (popup mode) */
.banya-config-e__modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, .6);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  animation: banya-modal-in .15s ease;
}
.banya-config-e__modal {
  position: relative;
  background: var(--warm-bg);
  color: var(--warm-text);
  max-width: 640px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.banya-config-e__modal-close {
  position: absolute;
  top: 12px;
  right: 14px;
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  color: inherit;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
}
.banya-config-e__modal-photo {
  aspect-ratio: 16 / 9;
  background: rgba(184, 138, 74, .22);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono), ui-monospace, monospace;
  font-size: 11px;
  letter-spacing: .08em;
  text-transform: uppercase;
  opacity: .8;
}
.banya-config-e__modal-title {
  font-family: var(--font-serif), serif;
  font-size: clamp(28px, 4vw, 40px);
  font-weight: 500;
  line-height: 1.1;
  margin: 0;
}
.banya-config-e__modal-desc {
  font-family: var(--font-sans), sans-serif;
  font-size: 15px;
  line-height: 1.55;
  margin: 0;
}
.banya-config-e__modal-cta {
  align-self: flex-start;
  background: var(--warm-deep);
  color: var(--warm-bg);
  border: 1px solid var(--warm-deep);
  padding: 12px 22px;
  font-family: var(--font-sans), sans-serif;
  font-size: 14px;
  letter-spacing: .04em;
  cursor: pointer;
  text-transform: none;
}
.banya-config-e__modal-cta:hover { filter: brightness(1.08); }

/* Counter */
.banya-config-e__counter-block {
  margin-bottom: 28px;
}
.banya-config-e__counter-label,
.banya-config-e__addons-label {
  font-family: var(--font-sans), sans-serif;
  font-size: 12px;
  letter-spacing: .14em;
  text-transform: uppercase;
  opacity: .7;
  margin-bottom: 12px;
}
.banya-config-e__counter {
  display: flex;
  align-items: center;
  gap: 16px;
}
.banya-config-e__counter button {
  width: 36px;
  height: 36px;
  border: 1px solid currentColor;
  background: transparent;
  color: inherit;
  font-size: 18px;
  cursor: pointer;
  line-height: 1;
}
.banya-config-e__counter button:hover { background: rgba(0, 0, 0, .06); }
.banya-config-e__count {
  font-family: var(--font-serif), serif;
  font-size: 28px;
  font-weight: 500;
  min-width: 2ch;
  text-align: center;
}

/* Addons */
.banya-config-e__addons-hint {
  font-family: var(--font-sans), sans-serif;
  font-style: italic;
  font-size: 13px;
  line-height: 1.45;
  opacity: .75;
  margin: 0 0 10px;
  max-width: 36ch;
}
.banya-config-e__addons-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.banya-config-e__addon {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid transparent;
  transition: border-color .15s, background .15s;
}
.banya-config-e__addon:hover {
  border-color: var(--warm-text);
  background: rgba(0, 0, 0, .03);
}
.banya-config-e__addon-label {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex: 1;
}
.banya-config-e__addon-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: var(--warm-deep);
  cursor: pointer;
}
.banya-config-e__addon-name {
  font-family: var(--font-sans), sans-serif;
  font-size: 14px;
}
.banya-config-e__addon-info {
  width: 22px;
  height: 22px;
  border: 1px solid currentColor;
  border-radius: 50%;
  background: transparent;
  color: inherit;
  font-size: 11px;
  line-height: 1;
  cursor: pointer;
  opacity: .55;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  transition: opacity .15s;
}
.banya-config-e__addon-info:hover { opacity: 1; }
.banya-config-e__addon-tooltip {
  position: absolute;
  bottom: calc(100% + 6px);
  right: 0;
  width: 260px;
  max-width: 80vw;
  background: var(--warm-text);
  color: var(--warm-bg);
  padding: 10px 12px;
  font-family: var(--font-sans), sans-serif;
  font-size: 13px;
  line-height: 1.4;
  opacity: 0;
  pointer-events: none;
  transition: opacity .15s;
  z-index: 5;
}
.banya-config-e__addon.has-hover-tooltip:hover .banya-config-e__addon-tooltip,
.banya-config-e__addon-tooltip.is-open {
  opacity: 1;
}
@media (hover: none) {
  /* На устройствах без hover скрываем чистый hover-тултип */
  .banya-config-e__addon.has-hover-tooltip:not(:has(.is-open))
    .banya-config-e__addon-tooltip {
    opacity: 0;
  }
}

/* Cart */
.banya-config-e__cart {
  border-top: 1px solid var(--warm-text);
  padding-top: 24px;
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  align-items: center;
}
.banya-config-e__cart-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.banya-config-e__cart-label {
  font-family: var(--font-sans), sans-serif;
  font-size: 12px;
  letter-spacing: .14em;
  text-transform: uppercase;
  opacity: .7;
}
.banya-config-e__cart-summary {
  font-family: var(--font-serif), serif;
  font-size: clamp(16px, 1.5vw, 20px);
  line-height: 1.4;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.banya-config-e__cart-program { font-weight: 500; }
.banya-config-e__cart-addons {
  font-family: var(--font-sans), sans-serif;
  font-size: 14px;
  opacity: .85;
}
.banya-config-e__cart-people {
  font-family: var(--font-sans), sans-serif;
  font-size: 13px;
  opacity: .75;
}
.banya-config-e__cart-price {
  display: flex;
  flex-direction: column;
  margin-top: 8px;
}
.banya-config-e__cart-price-label {
  font-family: var(--font-sans), sans-serif;
  font-size: 12px;
  letter-spacing: .14em;
  text-transform: uppercase;
  opacity: .7;
  margin-bottom: 4px;
}
.banya-config-e__cart-price-value {
  font-family: var(--font-serif), serif;
  font-size: clamp(22px, 2.4vw, 32px);
  font-weight: 500;
  color: var(--warm-deep);
}

@media (max-width: 768px) {
  .banya-config-e__grid {
    grid-template-columns: 1fr 1fr;
    gap: 32px;
  }
}
@media (max-width: 640px) {
  .banya-config-e__grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }
  .banya-config-e__program {
    grid-template-columns: 1fr;
  }
  .banya-config-e__program-photo {
    width: 100%;
  }
  .banya-config-e__cart {
    grid-template-columns: 1fr;
  }
  .banya-config-e__addon-tooltip {
    right: auto;
    left: 0;
  }
}
```

### Step 6.2 — Проверить визуально

- [ ] Запустить `npm run dev`, открыть `/banya`, убедиться что:
  - Сетка двухколоночная на десктопе.
  - Карточки программ кликаются, активная подсвечивается.
  - При DETAILS_MODE === "inline" — клик раскрывает блок «Что внутри» под карточкой.
  - Счётчик работает (1–15).
  - Чекбоксы допников работают.
  - ⓘ рядом с допниками вызывает тултип.
  - Корзина внизу показывает диапазон цены, обновляется при изменении состава.

---

## Task 7 — Подключить в `/banya`

**Files:**
- Modify: `app/banya/page.tsx`

### Step 7.1 — Заменить импорт и рендер

- [ ] Изменить `import { BanyaConfigurator } from "../_components/banya/BanyaConfigurator";` на:

```tsx
import { BanyaConfiguratorE } from "../_components/banya/BanyaConfiguratorE";
```

- [ ] Изменить `<BanyaConfigurator />` на `<BanyaConfiguratorE />`.

### Step 7.2 — Сборка + ручная проверка

- [ ] `npx tsc --noEmit` — чисто.
- [ ] `npm run dev` — поднимается без ошибок.
- [ ] Открыть `/banya` — рендерится новый конфигуратор E.

---

## Task 8 — Ручная проверка трёх режимов каждой настройки

### Step 8.1 — `DETAILS_MODE`

- [ ] Поставить `DETAILS_MODE = "inline"` → клик раскрывает блок «Что внутри» под карточкой, повторный клик — закрывает и снимает выбор.
- [ ] Поставить `DETAILS_MODE = "popup"` → у каждой карточки виден «Подробнее →», клик по нему открывает модалку с фото, описанием и кнопкой «Выбрать»/«Снять выбор». Закрытие крестиком, backdrop'ом и Escape.
- [ ] Поставить `DETAILS_MODE = "none"` → клик просто выбирает карточку без раскрытия.

В каждом случае — `npx tsc --noEmit` и `npm run dev`.

### Step 8.2 — `TOOLTIP_MODE`

- [ ] `TOOLTIP_MODE = "hover"` → на десктопе hover показывает тултип; иконка ⓘ остаётся видимой, но клик не должен открывать тултип (на десктопе показывается hover-тултип всё равно).
- [ ] `TOOLTIP_MODE = "click"` → hover не показывает; клик по ⓘ открывает поп-овер, повторный клик / Escape закрывает.
- [ ] `TOOLTIP_MODE = "both"` → работают оба способа.

### Step 8.3 — Вернуть дефолтные значения

- [ ] Перед коммитом убедиться что в файле:

```ts
const DETAILS_MODE: "inline" | "popup" | "none" = "inline";
const TOOLTIP_MODE: "hover" | "click" | "both" = "both";
```

---

## Task 9 — Коммит и пуш

### Step 9.1 — Финальная сборка

- [ ] `npx tsc --noEmit` — чисто.
- [ ] `npm run build` — успех.

### Step 9.2 — Коммит и пуш

```bash
git add app/_components/banya/BanyaConfiguratorE.tsx app/banya/page.tsx app/globals.css docs/superpowers/plans/2026-05-31-banya-configurator-e.md
git commit -m "feat: конфигуратор-E (шеф+свобода) с переключаемыми режимами раскрытия и тултипов"
git push -u origin feature/configurator-e
```

(Часть стилей/компонента может быть уже в предыдущих коммитах из Task 1/2/5 — на финальном этапе остаются только новые файлы.)

---

## Self-review checklist

- [x] Спек covered: ветка, новый компонент, две точки настройки, левая колонка (программы + три режима раскрытия), правая колонка (счётчик + допники + три режима тултипа), корзина с ценой, стили `.banya-config-e*`, подключение в `/banya`, проверка трёх режимов, коммит и пуш.
- [x] Цены захардкожены (Section «Цены»).
- [x] Состав программы рендерится через `ADDON_LABELS` (DIRECTION_LABELS — была опечатка).
- [x] Mobile fallback для hover-тултипа — `@media (hover: none)`.
- [x] Старый `BanyaConfigurator.tsx` остаётся на диске и продолжает рендериться при необходимости (но не подключён в `/banya`).
- [x] Все символы (`ADDON_LABELS`, `PROGRAMS`, `ADDON_PRICES`, `BASE_PARENIE_PRICE`, `BANYA_APPLY_EVENT`, `peopleWord`, `formatRub`) импортируются из общего модуля.
