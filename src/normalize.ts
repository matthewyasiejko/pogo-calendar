import { Temporal } from "@js-temporal/polyfill";

export type ItemType =
  | "event"
  | "raid boss"
  | "raid hour"
  | "raid day"
  | "community day"
  | "spotlight hour"
  | "max battle"
  | "battle league"
  | "go pass"
  | "season"
  | "research"
  | "other";

export type TimeKind = "fixed" | "local";

export interface RaidInfo {
  tiers: Array<1 | 3 | 5 | "mega">;
  shadow: boolean;
  bosses: string[];
}

export interface CalendarItem {
  id: string;
  title: string;
  type: ItemType;
  raid?: RaidInfo;
  timeKind: TimeKind;
  start: string;
  end: string;
  sources: Array<{ name: string; url: string }>;
}

export interface RawItem {
  id?: string;
  title: string;
  type: ItemType;
  raid?: RaidInfo;
  timeKind?: TimeKind;
  startFixed?: boolean;
  start: string;
  end: string;
  sources: Array<{ name: string; url: string }>;
}

const EASTERN = "America/New_York";

function localDateTime(value: string): Temporal.PlainDateTime {
  return Temporal.PlainDateTime.from(value.replace(/(?:Z|[+-]\d\d:\d\d)$/, ""));
}

function easternDate(value: string, timeKind: TimeKind): Temporal.PlainDate {
  if (timeKind === "local") return localDateTime(value).toPlainDate();
  if (/Z$|[+-]\d\d:\d\d$/.test(value)) {
    return Temporal.Instant.from(value)
      .toZonedDateTimeISO(EASTERN)
      .toPlainDate();
  }
  return localDateTime(value).toPlainDate();
}

export function normalizeItem(raw: RawItem): CalendarItem {
  if (!raw.title.trim()) throw new Error("Item title is required");
  if (!raw.start || !raw.end)
    throw new Error(`Item "${raw.title}" requires start and end`);
  if (raw.sources.length === 0)
    throw new Error(`Item "${raw.title}" requires a source`);

  const timeKind = raw.timeKind ?? (raw.startFixed ? "fixed" : "local");
  const start =
    timeKind === "fixed"
      ? Temporal.Instant.from(raw.start).toString()
      : localDateTime(raw.start).toString();
  const end =
    timeKind === "fixed"
      ? Temporal.Instant.from(raw.end).toString()
      : localDateTime(raw.end).toString();

  if (timeKind === "local") {
    localDateTime(start);
    localDateTime(end);
  }

  const id =
    raw.id ??
    `leekduck:${raw.sources[0].url
      .replace(/^https?:\/\/[^/]+/, "")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-|-$/g, "")}`;

  return {
    id,
    title: raw.title.trim(),
    type: raw.type,
    raid: raw.raid,
    timeKind,
    start,
    end,
    sources: raw.sources,
  };
}

export function overlapsCurrentOrNextMonth(
  item: CalendarItem,
  now: Temporal.Instant = Temporal.Now.instant(),
): boolean {
  const easternNow = now.toZonedDateTimeISO(EASTERN);
  const currentStart = easternNow.toPlainDate().with({ day: 1 });
  const nextStart = currentStart.add({ months: 1 });
  const followingStart = nextStart.add({ months: 1 });
  const itemStart = easternDate(item.start, item.timeKind);
  const itemEnd = easternDate(item.end, item.timeKind);
  return (
    Temporal.PlainDate.compare(itemStart, followingStart) < 0 &&
    Temporal.PlainDate.compare(itemEnd, currentStart) >= 0
  );
}

export function normalizeItems(
  items: RawItem[],
  now?: Temporal.Instant,
): CalendarItem[] {
  return items
    .map(normalizeItem)
    .filter((item) => overlapsCurrentOrNextMonth(item, now))
    .sort((a, b) => a.start.localeCompare(b.start));
}
