import { Temporal } from "@js-temporal/polyfill";
import "./style.css";
import type { CalendarItem } from "../../src/normalize";
import { easternToday, expandItemToDays, previewDayItems } from "./calendar";
import { createDayDetail } from "./day-detail";
import {
  allTypesEnabled,
  availableTypes,
  filterItems,
  toggleType,
} from "./filters";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) throw new Error("App root was not found");
const appRoot = app;

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
let selectedDay: string | null = null;
let closeOpenDay: (() => void) | null = null;

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeOpenDay?.();
});

function monthLabel(month: Temporal.PlainYearMonth): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(month.year, month.month - 1, 1));
}

function createElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  className?: string,
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  return element;
}

function renderMonth(
  items: CalendarItem[],
  month: Temporal.PlainYearMonth,
  today: Temporal.PlainDate,
  activeTypes: Set<CalendarItem["type"]>,
): void {
  closeOpenDay = null;
  appRoot.replaceChildren();

  const shell = createElement("main", "calendar");
  const header = createElement("header", "calendar-header");
  const title = createElement("h1");
  title.textContent = monthLabel(month);

  const current = easternToday().with({ day: 1 }).toPlainYearMonth();
  const next = easternToday()
    .with({ day: 1 })
    .add({ months: 1 })
    .toPlainYearMonth();
  const controls = createElement("div", "month-controls");

  for (const [label, target] of [
    ["Current month", current],
    ["Next month", next],
  ] as const) {
    const button = createElement("button");
    button.type = "button";
    button.textContent = label;
    button.classList.toggle(
      "active",
      target.year === month.year && target.month === month.month,
    );
    button.addEventListener("click", () =>
      renderMonth(items, target, today, activeTypes),
    );
    controls.append(button);
  }

  header.append(title, controls);

  const filters = createElement("section", "type-filters");
  const filterTitle = createElement("h2");
  filterTitle.textContent = "Item types";
  const filterControls = createElement("div", "filter-controls");

  for (const type of availableTypes(items)) {
    const label = createElement("label", "filter-control");
    const checkbox = createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = activeTypes.has(type);
    const labelText = createElement("span");
    labelText.textContent = type;
    checkbox.addEventListener("change", () => {
      const next = toggleType(activeTypes, type, checkbox.checked);
      renderMonth(items, month, today, next);
    });
    label.append(checkbox, labelText);
    filterControls.append(label);
  }

  const reset = createElement("button", "filter-reset");
  reset.type = "button";
  reset.textContent = "Reset";
  reset.addEventListener("click", () =>
    renderMonth(items, month, today, allTypesEnabled(availableTypes(items))),
  );
  filters.append(filterTitle, filterControls, reset);

  const grid = createElement("section", "month-grid");
  grid.setAttribute("aria-label", `${monthLabel(month)} calendar`);
  for (const weekday of weekdays) {
    const heading = createElement("div", "weekday");
    heading.textContent = weekday;
    grid.append(heading);
  }

  const monthStart = month.toPlainDate({ day: 1 });
  const gridStart = monthStart.subtract({ days: monthStart.dayOfWeek % 7 });
  const expanded = new Map<string, CalendarItem[]>();
  for (const item of filterItems(items, activeTypes)) {
    for (const day of expandItemToDays(item)) {
      const dayItems = expanded.get(day) ?? [];
      dayItems.push(item);
      expanded.set(day, dayItems);
    }
  }

  const openDay = (date: string): void => {
    selectedDay = date;
    renderMonth(items, month, today, activeTypes);
    appRoot.querySelector<HTMLButtonElement>(".day-detail-close")?.focus();
  };
  for (let index = 0; index < 42; index += 1) {
    const date = gridStart.add({ days: index });
    const dateString = date.toString();
    const cell = createElement("article", "day");
    if (date.month !== month.month || date.year !== month.year) {
      cell.classList.add("outside-month");
    }
    if (Temporal.PlainDate.compare(date, today) === 0) {
      cell.classList.add("today");
    }

    const number = createElement("div", "day-number");
    const dayButton = createElement("button", "day-open");
    dayButton.type = "button";
    dayButton.textContent = String(date.day);
    dayButton.dataset.day = dateString;
    dayButton.setAttribute(
      "aria-label",
      `Open ${date.toLocaleString("en-US", { dateStyle: "full" })}`,
    );
    dayButton.setAttribute("aria-expanded", String(selectedDay === dateString));
    dayButton.addEventListener("click", () => openDay(dateString));
    number.append(dayButton);
    cell.append(number);

    const itemList = createElement("div", "day-items");
    const dayItems = expanded.get(dateString) ?? [];
    const { visibleItems, remainingCount } = previewDayItems(dayItems);
    for (const item of visibleItems) {
      const source = item.sources[0];
      const link = createElement("a", "calendar-item");
      if (source) link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      const marker = createElement("span", "type-marker");
      marker.textContent = item.type.slice(0, 1).toUpperCase();
      marker.title = item.type;
      marker.setAttribute("aria-label", item.type);

      const titleText = createElement("span", "item-title");
      titleText.textContent = item.title;
      link.append(marker, titleText);
      itemList.append(link);
    }
    if (remainingCount > 0) {
      const more = createElement("button", "day-more");
      more.type = "button";
      more.textContent = `+${remainingCount} more`;
      more.setAttribute(
        "aria-label",
        `Show all ${dayItems.length} items on ${date.toLocaleString("en-US", { dateStyle: "full" })}`,
      );
      more.addEventListener("click", () => openDay(dateString));
      itemList.append(more);
    }
    cell.append(itemList);
    cell.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a, button"))
        return;
      openDay(dateString);
    });
    grid.append(cell);
  }

  const layout = createElement("div", "calendar-layout");
  layout.append(grid);
  if (selectedDay) {
    const detailItems = expanded.get(selectedDay) ?? [];
    const backdrop = createElement("button", "day-detail-backdrop");
    backdrop.type = "button";
    backdrop.setAttribute("aria-label", "Close day details");
    const closeDay = (): void => {
      const closingDay = selectedDay;
      selectedDay = null;
      renderMonth(items, month, today, activeTypes);
      if (closingDay) {
        appRoot
          .querySelector<HTMLButtonElement>(`button[data-day="${closingDay}"]`)
          ?.focus();
      }
    };
    backdrop.addEventListener("click", closeDay);
    closeOpenDay = closeDay;
    layout.append(
      backdrop,
      createDayDetail(selectedDay, detailItems, closeDay),
    );
  }

  shell.append(header, filters, layout);
  appRoot.append(shell);
}

async function load(): Promise<void> {
  appRoot.innerHTML =
    '<main class="calendar"><h1>Pokémon GO Calendar</h1><p>Loading…</p></main>';
  const response = await fetch(`${import.meta.env.BASE_URL}events.json`);
  if (!response.ok) {
    throw new Error(`Could not load events (${response.status})`);
  }
  const items = (await response.json()) as CalendarItem[];
  const today = easternToday();
  renderMonth(
    items,
    today.with({ day: 1 }).toPlainYearMonth(),
    today,
    allTypesEnabled(availableTypes(items)),
  );
}

load().catch((error: unknown) => {
  appRoot.innerHTML = `<main class="calendar"><h1>Pokémon GO Calendar</h1><p>Could not load data: ${error instanceof Error ? error.message : String(error)}</p></main>`;
});
