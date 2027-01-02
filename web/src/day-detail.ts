import { Temporal } from "@js-temporal/polyfill";
import type { CalendarItem } from "../../src/normalize";
import { EASTERN, itemDate } from "./calendar";
import {
  groupRaidBosses,
  raidBossItems,
  raidTierLabel,
  type RaidBossGroup,
  type RaidTierGroup,
} from "./raids";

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

function formatDate(item: CalendarItem, value: string): string {
  return itemDate(item, value).toLocaleString("en-US", {
    dateStyle: "medium",
  });
}

function isBossPageItem(item: CalendarItem): boolean {
  return item.id.includes(":raid-boss:");
}

function bossEventSource(boss: RaidBossGroup) {
  const item = boss.items.find((candidate) => !isBossPageItem(candidate));
  return item?.sources[0];
}

function bossDateLabel(boss: RaidBossGroup): string {
  const dates = [
    ...new Set(boss.items.map((item) => formatDate(item, item.end))),
  ];
  return dates.length === 1 ? dates[0] : dates.join(", ");
}

function createRaidBossLink(
  boss: RaidBossGroup,
): HTMLAnchorElement | HTMLSpanElement {
  const source = bossEventSource(boss);
  const name = source
    ? document.createElement("a")
    : document.createElement("span");
  name.textContent = boss.name;
  if (source && name instanceof HTMLAnchorElement) {
    name.href = source.url;
    name.target = "_blank";
    name.rel = "noopener noreferrer";
  }
  return name;
}

function createRaidTier(
  tier: RaidTierGroup,
  headingEndDate: string | null,
  savedIds: Set<string>,
  onToggleSaved: (itemIds: string[]) => void,
): HTMLElement {
  const section = document.createElement("section");
  section.className = "raid-tier";

  const heading = document.createElement("h5");
  heading.textContent = raidTierLabel(tier.tier);
  if (headingEndDate) {
    const end = document.createElement("span");
    end.className = "raid-end-date";
    end.textContent = ` · ends ${headingEndDate}`;
    heading.append(end);
  }
  section.append(heading);

  const bosses = document.createElement("p");
  bosses.className = "raid-bosses";
  for (const [index, boss] of tier.bosses.entries()) {
    if (index > 0) bosses.append(document.createTextNode(", "));
    const bossEntry = document.createElement("span");
    bossEntry.className = "raid-boss-entry";
    bossEntry.append(createRaidBossLink(boss));
    const bossIds = boss.items.map((item) => item.id);
    const saved = bossIds.some((id) => savedIds.has(id));
    const save = document.createElement("button");
    save.type = "button";
    save.className = "save-button";
    save.textContent = saved ? "★" : "☆";
    save.setAttribute(
      "aria-label",
      `${saved ? "Unsave" : "Save"} ${boss.name}`,
    );
    save.setAttribute("aria-pressed", String(saved));
    save.addEventListener("click", () => onToggleSaved(bossIds));
    bossEntry.append(save);
    bosses.append(bossEntry);
    if (!headingEndDate) {
      bosses.append(document.createTextNode(` (ends ${bossDateLabel(boss)})`));
    }
  }
  section.append(bosses);
  return section;
}

function createRaidBlock(
  items: CalendarItem[],
  savedIds: Set<string>,
  onToggleSaved: (itemIds: string[]) => void,
): HTMLElement | null {
  const raids = raidBossItems(items);
  const groups = groupRaidBosses(raids);
  if (groups.length === 0) return null;

  const block = document.createElement("section");
  block.className = "raid-block";
  const title = document.createElement("h3");
  title.textContent = "Raids";
  block.append(title);

  for (const kind of groups) {
    const kindSection = document.createElement("section");
    kindSection.className = "raid-kind";
    const kindHeading = document.createElement("h4");
    kindHeading.textContent = kind.kind;
    kindSection.append(kindHeading);

    for (const tier of kind.tiers) {
      const headingEndDate =
        tier.endDates.length === 1
          ? formatDate(tier.bosses[0].items[0], tier.endDates[0])
          : null;
      kindSection.append(
        createRaidTier(tier, headingEndDate, savedIds, onToggleSaved),
      );
    }
    block.append(kindSection);
  }

  const raidPageSource = raids
    .flatMap((item) => item.sources)
    .find(
      (source) =>
        source.name === "Leek Duck" && source.url.includes("/raid-bosses/"),
    );
  if (raidPageSource) {
    const link = document.createElement("a");
    link.className = "raid-page-link";
    link.href = raidPageSource.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Leek Duck raid bosses";
    block.append(link);
  }

  const eventUrls = new Set(
    raids
      .filter((item) => !isBossPageItem(item))
      .flatMap((item) => item.sources)
      .map((source) => source.url),
  );
  const otherSources = [
    ...new Map(
      raids
        .flatMap((item) => item.sources)
        .filter(
          (source) =>
            source.url !== raidPageSource?.url && !eventUrls.has(source.url),
        )
        .map((source) => [source.url, source]),
    ).values(),
  ];
  if (otherSources.length > 0) {
    const sources = document.createElement("p");
    sources.className = "raid-other-sources";
    sources.append(document.createTextNode("Other sources: "));
    for (const [index, source] of otherSources.entries()) {
      if (index > 0) sources.append(document.createTextNode(", "));
      const link = document.createElement("a");
      link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = source.name;
      sources.append(link);
    }
    block.append(sources);
  }

  return block;
}

export function createDayDetail(
  date: string,
  items: CalendarItem[],
  onClose: () => void,
  savedIds: Set<string>,
  onToggleSaved: (itemIds: string[]) => void,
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

  const raidBlock = createRaidBlock(items, savedIds, onToggleSaved);
  if (raidBlock) panel.append(raidBlock);

  const list = document.createElement("ul");
  list.className = "day-detail-list";
  for (const item of items) {
    if (item.type === "raid boss") continue;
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
    const save = document.createElement("button");
    save.type = "button";
    save.className = "save-button";
    const saved = savedIds.has(item.id);
    save.textContent = saved ? "★" : "☆";
    save.setAttribute(
      "aria-label",
      `${saved ? "Unsave" : "Save"} ${item.title}`,
    );
    save.setAttribute("aria-pressed", String(saved));
    save.addEventListener("click", () => onToggleSaved([item.id]));
    entry.append(save);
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
