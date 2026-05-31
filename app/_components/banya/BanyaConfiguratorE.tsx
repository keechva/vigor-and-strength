"use client";

import { useState, useEffect } from "react";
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

  const { min, max } = priceRange();
  const selectedProgram = PROGRAMS.find((p) => p.key === program);

  const showHoverTooltip =
    TOOLTIP_MODE === "hover" || TOOLTIP_MODE === "both";
  const showClickTooltip =
    TOOLTIP_MODE === "click" || TOOLTIP_MODE === "both";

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
                        <span className="banya-config-e__program-name">
                          {p.name}
                        </span>
                        <span className="banya-config-e__program-desc">
                          {p.desc}
                        </span>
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
                        <div className="banya-config-e__details-label">
                          Что внутри
                        </div>
                        <ul className="banya-config-e__details-list">
                          {p.composition.length === 0 ? (
                            <li>Базовое парение, подбор под группу</li>
                          ) : (
                            p.composition.map((k) => (
                              <li key={k}>{ADDON_LABELS[k]}</li>
                            ))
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
          </div>

          {/* Правая колонка */}
          <div className="banya-config-e__col banya-config-e__col--custom">
            <div className="meta banya-config-e__col-meta">Соберите сами</div>
            <h3 className="banya-config-e__col-title">Своя комбинация</h3>

            <div className="banya-config-e__counter-block">
              <div className="banya-config-e__counter-label">
                Количество человек
              </div>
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

            <div className="banya-config-e__addons-block">
              <div className="banya-config-e__addons-label">Допники</div>
              {program && (
                <p className="banya-config-e__addons-hint">
                  Подсвечены допники из «{selectedProgram?.name}». Можно убрать
                  или добавить.
                </p>
              )}
              <ul className="banya-config-e__addons-list">
                {(Object.keys(ADDON_LABELS) as AddonKey[]).map((key) => {
                  const checked = addons.includes(key);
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
                          onClick={() => {
                            if (showClickTooltip) {
                              setOpenTooltip((cur) =>
                                cur === key ? null : key,
                              );
                            }
                          }}
                        >
                          ⓘ
                        </button>
                      )}
                      {(showHoverTooltip ||
                        (showClickTooltip && isOpenTip)) && (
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
          </div>
        </div>

        {/* Корзина */}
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

        {/* Модалка popup */}
        {DETAILS_MODE === "popup" &&
          popupKey &&
          (() => {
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
                  <div
                    className="banya-config-e__modal-photo"
                    aria-hidden="true"
                  >
                    <span>фото · 16:9</span>
                  </div>
                  <h2
                    id="banya-config-e-modal-title"
                    className="banya-config-e__modal-title"
                  >
                    {p.name}
                  </h2>
                  <p className="banya-config-e__modal-desc">{p.desc}</p>
                  <div className="banya-config-e__details-label">
                    Что внутри
                  </div>
                  <ul className="banya-config-e__details-list">
                    {p.composition.length === 0 ? (
                      <li>Базовое парение, подбор под группу</li>
                    ) : (
                      p.composition.map((k) => (
                        <li key={k}>{ADDON_LABELS[k]}</li>
                      ))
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
      </div>
    </section>
  );
}
