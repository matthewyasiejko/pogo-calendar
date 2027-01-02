import * as cheerio from "cheerio";
import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import type { ItemType, RawItem } from "../normalize";

export const POKEMON_GO_HUB_FEED_URL = "https://pokemongohub.net/feed/";
export const POKEMON_GO_HUB_USER_AGENT =
  "pogo-calendar/0.1 (personal event calendar; repository maintainer)";
const REQUEST_TIMEOUT_MS = 12_000;

export interface FetchOptions {
  cacheDir?: string;
  force?: boolean;
  userAgent?: string;
}

function cachePath(cacheDir: string, url: string): string {
  return join(
    cacheDir,
    `${createHash("sha256").update(url).digest("hex")}.xml`,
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

async function fetchFeed(options: FetchOptions): Promise<string> {
  const cacheDir = options.cacheDir;
  if (cacheDir) {
    await mkdir(cacheDir, { recursive: true });
    const path = cachePath(cacheDir, POKEMON_GO_HUB_FEED_URL);
    if (!options.force && (await isFreshToday(path)))
      return readFile(path, "utf8");

    const response = await fetch(POKEMON_GO_HUB_FEED_URL, {
      headers: { "User-Agent": options.userAgent ?? POKEMON_GO_HUB_USER_AGENT },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok)
      throw new Error(
        `Pokémon GO Hub fetch failed (${response.status}) for ${POKEMON_GO_HUB_FEED_URL}`,
      );
    const xml = await response.text();
    await writeFile(path, xml);
    return xml;
  }

  const response = await fetch(POKEMON_GO_HUB_FEED_URL, {
    headers: { "User-Agent": options.userAgent ?? POKEMON_GO_HUB_USER_AGENT },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok)
    throw new Error(
      `Pokémon GO Hub fetch failed (${response.status}) for ${POKEMON_GO_HUB_FEED_URL}`,
    );
  return response.text();
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parseTime(value: string): string {
  const match = value.match(/^(\d{1,2})(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?)$/i);
  if (!match) throw new Error(`Cannot parse Pokémon GO Hub time ${value}`);
  const [, hourText, minuteText = "00", meridiem] = match;
  let hour = Number(hourText) % 12;
  if (/^p/i.test(meridiem)) hour += 12;
  return `${String(hour).padStart(2, "0")}:${minuteText}`;
}

function parseEventRange(text: string): { start: string; end: string } | null {
  const match = text.match(
    /(?:[A-Z][a-z]+,\s*)?([A-Z][a-z]+)\s+(\d{1,2}),\s+(\d{4}),\s+from\s+(.+?)\s+to\s+(.+?)\s+(?:local time|\.)/i,
  );
  if (!match) return null;

  const [, monthName, dayText, year, startTime, endTime] = match;
  const month = MONTHS.indexOf(monthName);
  if (month < 0) return null;
  try {
    const day = dayText.padStart(2, "0");
    const date = `${year}-${String(month + 1).padStart(2, "0")}-${day}`;
    return {
      start: `${date}T${parseTime(startTime.trim())}`,
      end: `${date}T${parseTime(endTime.trim())}`,
    };
  } catch {
    return null;
  }
}

function itemType(title: string): ItemType {
  const lower = title.toLowerCase();
  if (lower.includes("community day")) return "community day";
  if (lower.includes("raid hour")) return "raid hour";
  if (lower.includes("raid day")) return "raid day";
  if (lower.includes("spotlight hour")) return "spotlight hour";
  if (lower.includes("raid")) return "raid boss";
  return "event";
}

export function parseEventsFeed(xml: string): RawItem[] {
  const $ = cheerio.load(xml, { xmlMode: true });
  const items: RawItem[] = [];

  $("item").each((_index, element) => {
    const item = $(element);
    const link = item.find("link").first().text().trim();
    if (!link.includes("/post/event/")) return;

    const title = item.find("title").first().text().trim();
    const encodedElement = item
      .children()
      .toArray()
      .find((element) => element.tagName.endsWith(":encoded"));
    const encoded = encodedElement ? $(encodedElement).text() : "";
    const text = cheerio
      .load(encoded)
      .text()
      .replace(/\u00a0/g, " ");
    const range = parseEventRange(text);
    if (!title || !range) return;

    items.push({
      id: `pokemon-go-hub:${basename(link.replace(/\/$/, ""))}`,
      title,
      type: itemType(title),
      timeKind: "local",
      start: range.start,
      end: range.end,
      sources: [{ name: "Pokémon GO Hub", url: link }],
    });
  });

  return items;
}

export async function fetchPokemonGoHub(
  options: FetchOptions = {},
): Promise<RawItem[]> {
  return parseEventsFeed(await fetchFeed(options));
}
