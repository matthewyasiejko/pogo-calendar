import { Temporal } from "@js-temporal/polyfill";
import "./style.css";
import type { CalendarItem } from "../../src/normalize";
import { easternToday, expandItemToDays } from "./calendar";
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
    number.textContent = String(date.day);
    cell.append(number);

    const itemList = createElement("div", "day-items");
    for (const item of expanded.get(dateString) ?? []) {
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
    cell.append(itemList);
    grid.append(cell);
  }

  shell.append(header, filters, grid);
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
