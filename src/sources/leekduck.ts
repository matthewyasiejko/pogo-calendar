import * as cheerio from "cheerio";
import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import type { ItemType, RaidInfo, RawItem } from "../normalize";

export const LEEKDUCK_EVENTS_URL = "https://leekduck.com/events/";
export const LEEKDUCK_RAIDS_URL = "https://leekduck.com/raid-bosses/";
export const LEEKDUCK_USER_AGENT =
  "pogo-calendar/0.1 (personal event calendar; repository maintainer)";
const REQUEST_TIMEOUT_MS = 12_000;

export interface FetchOptions {
  cacheDir?: string;
  force?: boolean;
  delayMs?: number;
  userAgent?: string;
}

function cachePath(cacheDir: string, url: string): string {
  return join(
    cacheDir,
    `${createHash("sha256").update(url).digest("hex")}.html`,
  );
}

async function isFreshToday(path: string): Promise<boolean> {
  try {
    const info = await stat(path);
    return (
      info.mtime.toISOString().slice(0, 10) ===
      new Date().toISOString().slice(0, 10)
    );
  } catch {
    return false;
  }
}

async function fetchPage(url: string, options: FetchOptions): Promise<string> {
  const cacheDir = options.cacheDir;
  if (cacheDir) {
    await mkdir(cacheDir, { recursive: true });
    const path = cachePath(cacheDir, url);
    if (!options.force && (await isFreshToday(path)))
      return readFile(path, "utf8");

    const response = await fetch(url, {
      headers: { "User-Agent": options.userAgent ?? LEEKDUCK_USER_AGENT },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok)
      throw new Error(`Leek Duck fetch failed (${response.status}) for ${url}`);
    const html = await response.text();
    await writeFile(path, html);
    return html;
  }

  const response = await fetch(url, {
    headers: { "User-Agent": options.userAgent ?? LEEKDUCK_USER_AGENT },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok)
    throw new Error(`Leek Duck fetch failed (${response.status}) for ${url}`);
  return response.text();
}

function localIso(date: string, time: string): string {
  const parsed = new Date(`${date} ${time}`);
  if (Number.isNaN(parsed.valueOf()))
    throw new Error(`Cannot parse raid time ${date} ${time}`);
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  const hours = String(parsed.getHours()).padStart(2, "0");
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function listedType(type: string): ItemType {
  const mapped: Record<string, ItemType> = {
    "raid-battles": "raid boss",
    "raid-hour": "raid hour",
    "raid-day": "raid day",
    "community-day": "community day",
    "pokémon-spotlight-hour": "spotlight hour",
    "max-battles": "max battle",
    "max-mondays": "max battle",
    "go-battle-league": "battle league",
    "go-pass": "go pass",
    season: "season",
    research: "research",
    "timed-research": "research",
    event: "event",
    "choose-your-path": "event",
    "pokémon-go-tour": "event",
  };
  const result = mapped[type];
  if (!result) console.warn(`Leek Duck: unmapped event type "${type}"`);
  return result ?? "other";
}

function raidTiers(title: string): RaidInfo["tiers"] {
  const lower = title.toLowerCase();
  const tiers: RaidInfo["tiers"] = [];
  if (lower.includes("mega")) tiers.push("mega");
  if (/(^|\s)1[- ]star/.test(lower)) tiers.push(1);
  if (/(^|\s)3[- ]star/.test(lower)) tiers.push(3);
  if (/(^|\s)5[- ]star/.test(lower)) tiers.push(5);
  return tiers;
}

function raidBosses(title: string): string[] {
  const beforeQualifier = title
    .split(/\s+(?:in|for)\s+(?:[15]-star|Mega|Shadow)\b/i)[0]
    ?.replace(/\s+(?:raid|raids|battles|hour|day)\b.*$/i, "")
    .trim();
  if (!beforeQualifier) return [];
  return beforeQualifier
    .replace(/\s+and\s+/gi, ", ")
    .split(/\s*,\s*/)
    .map((name) => name.trim())
    .filter(Boolean);
}

function raidInfo(title: string): RaidInfo {
  const lower = title.toLowerCase();
  return {
    tiers: raidTiers(title),
    shadow: lower.includes("shadow"),
    bosses: raidBosses(title),
  };
}

export function parseEventsListing(html: string): RawItem[] {
  const $ = cheerio.load(html);
  const items: RawItem[] = [];

  $("span.event-header-item-wrapper[data-event-start-date-check]").each(
    (_index, element) => {
      const wrapper = $(element);
      const link = wrapper.find("a.event-item-link").first();
      const href = link.attr("href");
      const title = wrapper.find("h2").first().text().trim();
      if (!href || !title) return;

      const start = wrapper.attr("data-event-start-date-check");
      const end =
        wrapper.attr("data-event-end-date") ??
        wrapper.attr("data-event-date-sort");
      if (!start || !end) return;

      const listedTypeValue = (
        wrapper.attr("data-event-type") ?? "event"
      ).toLowerCase();
      const type = listedType(listedTypeValue);
      const url = new URL(href, "https://leekduck.com").toString();
      items.push({
        id: `leekduck:${basename(href.replace(/\/$/, ""))}`,
        title,
        type,
        raid:
          type === "raid boss" || type === "raid hour" || type === "raid day"
            ? raidInfo(title)
            : undefined,
        timeKind: "local",
        start,
        end,
        sources: [{ name: "Leek Duck", url }],
      });
    },
  );

  return items;
}

function selectedRange(
  $: cheerio.CheerioAPI,
  selector: string,
): { start: string; end: string } | null {
  const values = $(selector).find(".time-value");
  if (values.length < 2) return null;
  const startText = $(values[0]).text().trim();
  const endText = $(values[1]).text().trim();
  try {
    return {
      start: localIso(startText.replace(/,\s*(\d{1,2}:\d{2})/, ", $1"), ""),
      end: localIso(endText.replace(/,\s*(\d{1,2}:\d{2})/, ", $1"), ""),
    };
  } catch {
    return null;
  }
}

function parseRaidDate(value: string): string {
  const match = value.match(
    /([A-Za-z]{3})\s+(\d{1,2}),\s*(\d{4}),\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i,
  );
  if (!match) throw new Error(`Cannot parse raid date ${value}`);
  const [, monthName, day, year, hourText, minute, meridiem] = match;
  const month = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ].indexOf(monthName);
  if (month < 0) throw new Error(`Cannot parse raid month ${monthName}`);
  let hour = Number(hourText) % 12;
  if (meridiem.toUpperCase() === "PM") hour += 12;
  return `${year}-${String(month + 1).padStart(2, "0")}-${day.padStart(2, "0")}T${String(hour).padStart(2, "0")}:${minute}`;
}

function raidItems(
  $: cheerio.CheerioAPI,
  containerSelector: string,
  selectorId: string,
): RawItem[] {
  const selector = $(`#${selectorId}`);
  const values = selector.find(".time-value");
  if (values.length < 2) return [];
  let start: string;
  let end: string;
  try {
    start = parseRaidDate($(values[0]).text().trim());
    end = parseRaidDate($(values[1]).text().trim());
  } catch {
    return [];
  }

  const items: RawItem[] = [];
  $(containerSelector)
    .find(".tier")
    .each((_tierIndex, tierElement) => {
      const tierName = $(tierElement).find(".tier-label").text().trim();
      const raidTier = tierName.toLowerCase().includes("mega")
        ? "mega"
        : tierName.toLowerCase().includes("1")
          ? 1
          : tierName.toLowerCase().includes("3")
            ? 3
            : tierName.toLowerCase().includes("5")
              ? 5
              : null;
      $(tierElement)
        .find("p.name")
        .each((_bossIndex, nameElement) => {
          const name = $(nameElement).text().trim();
          if (!name) return;
          items.push({
            id: `leekduck:raid-boss:${start.slice(0, 10)}:${name
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "")}`,
            title: name,
            type: "raid boss",
            raid: {
              tiers: raidTier === null ? [] : [raidTier],
              shadow: containerSelector.includes("shadow"),
              bosses: [name],
            },
            timeKind: "local",
            start,
            end,
            sources: [{ name: "Leek Duck", url: LEEKDUCK_RAIDS_URL }],
          });
        });
    });
  return items;
}

export function parseRaidBosses(html: string): RawItem[] {
  const $ = cheerio.load(html);
  return [
    ...raidItems($, ".raid-bosses", "regular-raid-selector"),
    ...raidItems($, ".shadow-raid-bosses", "shadow-raid-selector"),
  ];
}

export async function fetchLeekDuck(
  options: FetchOptions = {},
): Promise<RawItem[]> {
  const eventsHtml = await fetchPage(LEEKDUCK_EVENTS_URL, options);
  await new Promise((resolve) => setTimeout(resolve, options.delayMs ?? 250));
  const raidsHtml = await fetchPage(LEEKDUCK_RAIDS_URL, options);
  return [...parseEventsListing(eventsHtml), ...parseRaidBosses(raidsHtml)];
}
