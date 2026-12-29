import { Temporal } from "@js-temporal/polyfill";
import type { CalendarItem } from "../../src/normalize";
import { EASTERN } from "./calendar";

function formatDateTime(item: CalendarItem, value: string): string {
  const date =
    item.timeKind === "fixed"
      ? new Date(Temporal.Instant.from(value).epochMilliseconds)
      : (() => {
          const local = Temporal.PlainDateTime.from(value);
          return new Date(
            Date.UTC(
              local.year,
              local.month - 1,
              local.day,
              local.hour,
              local.minute,
              local.second,
            ),
          );
        })();
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: item.timeKind === "fixed" ? EASTERN : "UTC",
  }).format(date);
}

export function createDayDetail(
  date: string,
  items: CalendarItem[],
  onClose: () => void,
): HTMLElement {
  const panel = document.createElement("aside");
  panel.className = "day-detail";
  panel.setAttribute("aria-labelledby", "day-detail-title");

  const header = document.createElement("header");
  header.className = "day-detail-header";

  const title = document.createElement("h2");
  title.id = "day-detail-title";
  title.textContent = Temporal.PlainDate.from(date).toLocaleString("en-US", {
    dateStyle: "full",
  });

  const close = document.createElement("button");
  close.className = "day-detail-close";
  close.type = "button";
  close.textContent = "Close";
  close.setAttribute("aria-label", "Close day details");
  close.addEventListener("click", onClose);
  header.append(title, close);
  panel.append(header);

  const list = document.createElement("ul");
  list.className = "day-detail-list";
  for (const item of items) {
    const entry = document.createElement("li");
    entry.className = "day-detail-item";

    const itemTitle = document.createElement("h3");
    itemTitle.textContent = item.title;

    const type = document.createElement("p");
    type.className = "day-detail-type";
    type.textContent = item.type;

    const dates = document.createElement("p");
    dates.className = "day-detail-dates";
    dates.textContent = `${formatDateTime(item, item.start)} – ${formatDateTime(item, item.end)}${item.timeKind === "fixed" ? " ET" : " (local)"}`;

    entry.append(itemTitle, type, dates);
    for (const source of item.sources) {
      const link = document.createElement("a");
      link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = `Source: ${source.name}`;
      entry.append(link);
    }
    list.append(entry);
  }

  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No items match the current filters.";
    list.append(empty);
  }
  panel.append(list);
  return panel;
}
