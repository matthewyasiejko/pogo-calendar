import { Temporal } from "@js-temporal/polyfill";
import "./style.css";
import type { CalendarItem } from "../../src/normalize";
import {
  easternToday,
  expandItemToDays,
  previewDayItems,
  sortDayItems,
} from "./calendar";
import { createDayDetail } from "./day-detail";
import {
  allGroupsEnabled,
  allRaidSubFiltersEnabled,
  availableGroups,
  filterGroup,
  filterItems,
  loadFilterState,
  saveFilterState,
  toggleGroup,
  type FilterGroup,
  type RaidKindFilter,
  type RaidShadowFilter,
  type RaidSubFilters,
  type RaidTierFilter,
} from "./filters";
import { raidBossItems, raidGridSummary } from "./raids";
import {
  loadSavedIds,
  saveSavedIds,
  savedOnlyItems,
  toggleSavedIds,
} from "./saved";

interface DisplayStatus {
  lastRun: string;
  sources: Record<
    string,
    {
      success: boolean;
      itemCount: number;
      lastSuccess?: string | null;
      error: string | null;
    }
  >;
}

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) throw new Error("App root was not found");
const appRoot = app;

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
let selectedDay: string | null = null;
let closeOpenDay: (() => void) | null = null;
let refreshInProgress = false;
let refreshNotice = "";
let savedOnly = false;
let savedIds = new Set<string>();

const filterStorage: Pick<Storage, "getItem" | "setItem"> | null = (() => {
  try {
    return localStorage;
  } catch {
    return null;
  }
})();
savedIds = loadSavedIds(filterStorage);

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

function formatTimestamp(timestamp: string): string {
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "unknown";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function renderMonth(
  items: CalendarItem[],
  month: Temporal.PlainYearMonth,
  today: Temporal.PlainDate,
  activeGroups: Set<FilterGroup>,
  raidFilters: RaidSubFilters,
  status: DisplayStatus | null,
  statusError: string | null,
): void {
  saveFilterState(filterStorage, {
    groups: [...activeGroups],
    raids: raidFilters,
  });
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
      renderMonth(
        items,
        target,
        today,
        activeGroups,
        raidFilters,
        status,
        statusError,
      ),
    );
    controls.append(button);
  }

  header.append(title, controls);

  const refreshPanel = createElement("section", "refresh-panel");
  const refreshButton = createElement("button", "refresh-button");
  refreshButton.type = "button";
  refreshButton.disabled = refreshInProgress;
  refreshButton.textContent = refreshInProgress ? "Refreshing…" : "Refresh";
  const refreshMessage = createElement("p", "refresh-message");
  refreshMessage.setAttribute("aria-live", "polite");
  refreshMessage.textContent = refreshNotice;

  const lastSuccessTimes = Object.values(status?.sources ?? {})
    .map(
      (source) =>
        source.lastSuccess ?? (source.success ? status?.lastRun : null),
    )
    .filter(
      (timestamp): timestamp is string =>
        timestamp !== null && timestamp !== undefined,
    )
    .map((timestamp) => Date.parse(timestamp))
    .filter(Number.isFinite);
  const lastUpdated = createElement("p", "last-updated");
  lastUpdated.textContent = lastSuccessTimes.length
    ? `Last updated: ${formatTimestamp(new Date(Math.min(...lastSuccessTimes)).toISOString())}`
    : "Last updated: never";

  const sourceResults = createElement("div", "source-results");
  for (const [name, source] of Object.entries(status?.sources ?? {})) {
    const result = createElement(
      "p",
      source.success ? "source-result" : "source-result source-warning",
    );
    result.textContent = source.success
      ? `${name}: ${source.itemCount} items`
      : `${name}: refresh failed; keeping ${source.itemCount} items. ${source.error ?? "Unknown error"}`;
    sourceResults.append(result);
  }
  if (statusError) {
    const error = createElement("p", "source-result source-warning");
    error.textContent = `Could not load refresh status: ${statusError}`;
    sourceResults.append(error);
  }

  refreshButton.addEventListener("click", async () => {
    refreshInProgress = true;
    refreshNotice = "Refreshing data…";
    refreshButton.disabled = true;
    refreshButton.textContent = "Refreshing…";
    refreshMessage.textContent = refreshNotice;
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}api/refresh`, {
        method: "POST",
      });
      if (!response.ok) {
        const result: unknown = await response.json();
        const detail =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? `: ${result.error}`
            : "";
        throw new Error(`Refresh failed (${response.status})${detail}`);
      }
      refreshNotice = "Refresh complete.";
      refreshInProgress = false;
      await load(false);
    } catch (error) {
      refreshInProgress = false;
      refreshNotice = `Refresh failed: ${error instanceof Error ? error.message : String(error)}`;
      refreshButton.disabled = false;
      refreshButton.textContent = "Refresh";
      refreshMessage.textContent = refreshNotice;
    }
  });
  if (import.meta.env.LOCAL_REFRESH) {
    refreshPanel.append(refreshButton, refreshMessage);
  }
  refreshPanel.append(lastUpdated, sourceResults);

  const filters = createElement("section", "type-filters");
  const filterTitle = createElement("h2");
  filterTitle.textContent = "Filter groups";
  const filterControls = createElement("div", "filter-controls");

  const savedOnlyControl = createElement(
    "label",
    "filter-control saved-only-control",
  );
  const savedOnlyCheckbox = createElement("input");
  savedOnlyCheckbox.type = "checkbox";
  savedOnlyCheckbox.checked = savedOnly;
  const savedOnlyText = createElement("span");
  savedOnlyText.textContent = "Saved only";
  savedOnlyCheckbox.addEventListener("change", () => {
    savedOnly = savedOnlyCheckbox.checked;
    renderMonth(
      items,
      month,
      today,
      activeGroups,
      raidFilters,
      status,
      statusError,
    );
  });
  savedOnlyControl.append(savedOnlyCheckbox, savedOnlyText);
  filterControls.append(savedOnlyControl);

  for (const group of availableGroups(items)) {
    const label = createElement("label", "filter-control");
    const checkbox = createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = activeGroups.has(group);
    const labelText = createElement("span");
    labelText.textContent = group;
    checkbox.addEventListener("change", () => {
      const next = toggleGroup(activeGroups, group, checkbox.checked);
      renderMonth(items, month, today, next, raidFilters, status, statusError);
    });
    label.append(checkbox, labelText);
    filterControls.append(label);
  }

  const raidSubfilters = createElement("details", "raid-subfilters");
  const raidSubfiltersSummary = createElement("summary");
  raidSubfiltersSummary.textContent = "Raid sub-filters";
  const raidSubfilterFieldset = createElement("fieldset");
  raidSubfilterFieldset.disabled = !activeGroups.has("Raids");

  const addRaidSubfilterGroup = <T extends string>(
    legendText: string,
    options: Array<[T, string]>,
    selected: T[],
    update: (next: T[]) => void,
  ): void => {
    const group = createElement("fieldset", "raid-subfilter-group");
    const legend = createElement("legend");
    legend.textContent = legendText;
    group.append(legend);
    for (const [value, labelText] of options) {
      const label = createElement("label", "filter-control");
      const checkbox = createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = selected.includes(value);
      const text = createElement("span");
      text.textContent = labelText;
      checkbox.addEventListener("change", () => {
        const next = checkbox.checked
          ? [...selected, value]
          : selected.filter((entry) => entry !== value);
        update(next);
      });
      label.append(checkbox, text);
      group.append(label);
    }
    raidSubfilterFieldset.append(group);
  };

  addRaidSubfilterGroup<RaidTierFilter>(
    "Tier",
    [
      ["1", "1-star"],
      ["3", "3-star"],
      ["5", "5-star"],
      ["mega", "Mega"],
    ],
    raidFilters.tiers,
    (tiers) =>
      renderMonth(
        items,
        month,
        today,
        activeGroups,
        { ...raidFilters, tiers },
        status,
        statusError,
      ),
  );
  addRaidSubfilterGroup<RaidShadowFilter>(
    "Kind",
    [
      ["normal", "Normal"],
      ["shadow", "Shadow"],
    ],
    raidFilters.shadows,
    (shadows) =>
      renderMonth(
        items,
        month,
        today,
        activeGroups,
        { ...raidFilters, shadows },
        status,
        statusError,
      ),
  );
  addRaidSubfilterGroup<RaidKindFilter>(
    "Raid kind",
    [
      ["bosses", "Bosses & rotations"],
      ["hours", "Raid Hours"],
      ["days", "Raid Days"],
    ],
    raidFilters.kinds,
    (kinds) =>
      renderMonth(
        items,
        month,
        today,
        activeGroups,
        { ...raidFilters, kinds },
        status,
        statusError,
      ),
  );
  raidSubfilters.append(raidSubfiltersSummary, raidSubfilterFieldset);

  const reset = createElement("button", "filter-reset");
  reset.type = "button";
  reset.textContent = "Reset";
  reset.addEventListener("click", () => {
    savedOnly = false;
    renderMonth(
      items,
      month,
      today,
      allGroupsEnabled(availableGroups(items)),
      allRaidSubFiltersEnabled(),
      status,
      statusError,
    );
  });
  filters.append(filterTitle, filterControls, raidSubfilters, reset);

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
  const visibleItems = savedOnly
    ? savedOnlyItems(items, savedIds)
    : filterItems(items, activeGroups, raidFilters);
  for (const item of visibleItems) {
    for (const day of expandItemToDays(item)) {
      const dayItems = expanded.get(day) ?? [];
      dayItems.push(item);
      expanded.set(day, dayItems);
    }
  }
  for (const dayItems of expanded.values()) {
    dayItems.splice(0, dayItems.length, ...sortDayItems(dayItems, savedIds));
  }

  const openDay = (date: string): void => {
    selectedDay = date;
    renderMonth(
      items,
      month,
      today,
      activeGroups,
      raidFilters,
      status,
      statusError,
    );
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
    const raids = raidBossItems(dayItems);
    const raidsSaved = raids.some((item) => savedIds.has(item.id));
    const previewEntries: Array<
      { kind: "raids"; title: string } | { kind: "item"; item: CalendarItem }
    > =
      raids.length > 0
        ? [
            { kind: "raids", title: raidGridSummary(raids) },
            ...sortDayItems(
              dayItems.filter((item) => item.type !== "raid boss"),
            ).map((item) => ({ kind: "item" as const, item })),
          ]
        : sortDayItems(dayItems, savedIds).map((item) => ({
            kind: "item" as const,
            item,
          }));
    previewEntries.sort((left, right) => {
      const leftSaved =
        left.kind === "raids" ? raidsSaved : savedIds.has(left.item.id);
      const rightSaved =
        right.kind === "raids" ? raidsSaved : savedIds.has(right.item.id);
      return Number(rightSaved) - Number(leftSaved);
    });
    const { visibleItems, remainingCount } = previewDayItems(previewEntries);
    for (const entry of visibleItems) {
      if (entry.kind === "raids") {
        const button = createElement("button", "calendar-item calendar-raids");
        button.type = "button";
        button.setAttribute(
          "aria-label",
          `Open Raids for ${date.toLocaleString("en-US", { dateStyle: "full" })}`,
        );
        const marker = createElement("span", "type-marker marker-raids");
        marker.textContent = "Rd";
        marker.title = "Raids";
        marker.setAttribute("aria-label", "Raids");
        const titleText = createElement("span", "item-title");
        titleText.textContent = entry.title;
        button.append(marker);
        if (raidsSaved) {
          const savedMarker = createElement("span", "saved-marker");
          savedMarker.textContent = "★";
          savedMarker.setAttribute("aria-label", "Saved");
          button.append(savedMarker);
        }
        button.append(titleText);
        button.addEventListener("click", () => openDay(dateString));
        itemList.append(button);
        continue;
      }

      const item = entry.item;
      const source = item.sources[0];
      const link = createElement("a", "calendar-item");
      if (source) link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      const marker = createElement("span", "type-marker");
      const group = filterGroup(item);
      const markerText: Record<FilterGroup, string> = {
        Events: "Ev",
        "Community Days": "CD",
        "Spotlight Hours": "SH",
        Raids: "Rd",
        "Max Battles": "MB",
        "GO Battle League": "BL",
        "Long-running": "LR",
        Other: "Ot",
      };
      marker.textContent = markerText[group];
      marker.classList.add(
        `marker-${group.toLowerCase().replace(/[^a-z]+/g, "-")}`,
      );
      marker.title = group;
      marker.setAttribute("aria-label", group);

      if (savedIds.has(item.id)) {
        const savedMarker = createElement("span", "saved-marker");
        savedMarker.textContent = "★";
        savedMarker.setAttribute("aria-label", "Saved");
        link.append(savedMarker);
      }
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
      renderMonth(
        items,
        month,
        today,
        activeGroups,
        raidFilters,
        status,
        statusError,
      );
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
      createDayDetail(
        selectedDay,
        detailItems,
        closeDay,
        savedIds,
        (itemIds) => {
          savedIds = toggleSavedIds(savedIds, itemIds);
          saveSavedIds(filterStorage, savedIds);
          renderMonth(
            items,
            month,
            today,
            activeGroups,
            raidFilters,
            status,
            statusError,
          );
        },
      ),
    );
  }

  shell.append(header, refreshPanel, filters, layout);
  appRoot.append(shell);
}

async function load(showLoading = true): Promise<void> {
  if (showLoading) {
    appRoot.innerHTML =
      '<main class="calendar"><h1>Pokémon GO Calendar</h1><p>Loading…</p></main>';
  }
  const statusRequest = fetch(`${import.meta.env.BASE_URL}status.json`)
    .then(async (response) => {
      if (!response.ok)
        throw new Error(`Could not load status (${response.status})`);
      return (await response.json()) as DisplayStatus;
    })
    .then((value) => ({ value, error: null }))
    .catch((error: unknown) => ({
      value: null,
      error: error instanceof Error ? error.message : String(error),
    }));
  const response = await fetch(`${import.meta.env.BASE_URL}events.json`);
  if (!response.ok) {
    throw new Error(`Could not load events (${response.status})`);
  }
  const items = (await response.json()) as CalendarItem[];
  const { value: status, error: statusError } = await statusRequest;
  const today = easternToday();
  const filterState = loadFilterState(filterStorage, availableGroups(items));
  renderMonth(
    items,
    today.with({ day: 1 }).toPlainYearMonth(),
    today,
    new Set(filterState.groups),
    filterState.raids,
    status,
    statusError,
  );
}

load().catch((error: unknown) => {
  appRoot.innerHTML = `<main class="calendar"><h1>Pokémon GO Calendar</h1><p>Could not load data: ${error instanceof Error ? error.message : String(error)}</p></main>`;
});
