import { describe, expect, it } from "vitest";
import { mergeItems } from "../src/merge";
import type { CalendarItem, RaidInfo } from "../src/normalize";

const item = (
  id: string,
  title: string,
  start: string,
  end: string,
  sourceName: string,
  sourceUrl: string,
  raid?: RaidInfo,
): CalendarItem => ({
  id,
  title,
  type: "event",
  raid,
  timeKind: "local",
  start,
  end,
  sources: [{ name: sourceName, url: sourceUrl }],
});

const raidItem = (
  id: string,
  title: string,
  type: "raid boss" | "raid hour" | "raid day",
  start: string,
  end: string,
  raid: RaidInfo,
  url: string,
): CalendarItem => ({
  id,
  title,
  type,
  raid,
  timeKind: "local",
  start,
  end,
  sources: [{ name: "Leek Duck", url }],
});

describe("mergeItems", () => {
  it("combines the same event and keeps every source", () => {
    const leekduck = item(
      "leekduck:event",
      "Winter Holiday 2026",
      "2026-12-22T10:00",
      "2026-12-28T20:00",
      "Leek Duck",
      "https://leekduck.com/events/winter-holiday-2026/",
    );
    const hub = item(
      "pokemon-go-hub:event",
      "  WINTER—HOLIDAY 2026 ",
      "2026-12-22T10:00",
      "2026-12-28T20:00",
      "Pokémon GO Hub",
      "https://pokemongohub.net/post/event/winter-holiday-2026/",
    );

    expect(mergeItems([[leekduck], [hub]])).toEqual([
      expect.objectContaining({
        title: "Winter Holiday 2026",
        sources: [leekduck.sources[0], hub.sources[0]],
      }),
    ]);
  });

  it("keeps an event reported by only one source", () => {
    const only = item(
      "leekduck:only",
      "Only Event",
      "2026-12-29T10:00",
      "2026-12-29T11:00",
      "Leek Duck",
      "https://leekduck.com/events/only/",
    );
    expect(mergeItems([[only], []])).toEqual([only]);
  });

  it("does not merge near-duplicates", () => {
    const left = item(
      "leekduck:left",
      "Holiday Event",
      "2026-12-29T10:00",
      "2026-12-29T11:00",
      "Leek Duck",
      "https://leekduck.com/events/holiday/",
    );
    const right = item(
      "pokemon-go-hub:right",
      "Holiday Event Classic",
      "2026-12-29T10:00",
      "2026-12-29T11:00",
      "Pokémon GO Hub",
      "https://pokemongohub.net/post/event/holiday/",
    );
    expect(mergeItems([[left], [right]])).toHaveLength(2);
  });

  it("does not merge the same title without overlapping dates", () => {
    const left = item(
      "leekduck:left",
      "Holiday Event",
      "2026-12-29T10:00",
      "2026-12-29T11:00",
      "Leek Duck",
      "https://leekduck.com/events/holiday/",
    );
    const right = item(
      "pokemon-go-hub:right",
      "Holiday Event",
      "2026-12-30T10:00",
      "2026-12-30T11:00",
      "Pokémon GO Hub",
      "https://pokemongohub.net/post/event/holiday/",
    );
    expect(mergeItems([[left], [right]])).toHaveLength(2);
  });

  it("folds multi-boss raid rotations and keeps both source links", () => {
    const rotation = raidItem(
      "leekduck:raikou-entei-suicune",
      "Raikou, Entei, and Suicune in 5-star Raid Battles",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: [5], shadow: false, bosses: ["Raikou", "Entei", "Suicune"] },
      "https://leekduck.com/events/raikou-entei-suicune/",
    );
    const boss = raidItem(
      "leekduck:raid-boss:2026-12-23:raikou",
      "Raikou",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: [5], shadow: false, bosses: ["Raikou"] },
      "https://leekduck.com/raid-bosses/",
    );

    expect(mergeItems([[rotation, boss]])).toEqual([
      expect.objectContaining({
        id: rotation.id,
        raid: expect.objectContaining({
          bosses: ["Raikou", "Entei", "Suicune"],
        }),
        sources: [rotation.sources[0], boss.sources[0]],
      }),
    ]);
  });

  it("does not fold Mega or Shadow bosses into different raid kinds", () => {
    const rotation = raidItem(
      "leekduck:mega-latios",
      "Mega Latios in Mega Raids",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: ["mega"], shadow: false, bosses: ["Mega Latios"] },
      "https://leekduck.com/events/mega-latios/",
    );
    const boss = raidItem(
      "leekduck:raid-boss:2026-12-23:latios",
      "Latios",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: [5], shadow: false, bosses: ["Latios"] },
      "https://leekduck.com/raid-bosses/",
    );
    const shadowBoss = raidItem(
      "leekduck:raid-boss:2026-12-23:shadow-latios",
      "Shadow Latios",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: [5], shadow: true, bosses: ["Shadow Latios"] },
      "https://leekduck.com/raid-bosses/",
    );

    expect(mergeItems([[rotation, boss, shadowBoss]])).toHaveLength(3);
  });

  it("does not fold a Shadow boss into a non-Shadow rotation with the same name", () => {
    const rotation = raidItem(
      "leekduck:latios",
      "Latios in 5-star Raid Battles",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: [5], shadow: false, bosses: ["Latios"] },
      "https://leekduck.com/events/latios/",
    );
    const shadowBoss = raidItem(
      "leekduck:raid-boss:2026-12-23:latios",
      "Shadow Latios",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: [5], shadow: true, bosses: ["Shadow Latios"] },
      "https://leekduck.com/raid-bosses/",
    );

    expect(mergeItems([[rotation, shadowBoss]])).toHaveLength(2);
  });

  it("does not fold boss-page items into Raid Hours", () => {
    const hour = raidItem(
      "leekduck:raid-hour",
      "Raikou Raid Hour",
      "raid hour",
      "2026-12-23T18:00",
      "2026-12-23T19:00",
      { tiers: [5], shadow: false, bosses: ["Raikou"] },
      "https://leekduck.com/events/raikou-raid-hour/",
    );
    const boss = raidItem(
      "leekduck:raid-boss:2026-12-23:raikou",
      "Raikou",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: [5], shadow: false, bosses: ["Raikou"] },
      "https://leekduck.com/raid-bosses/",
    );

    expect(mergeItems([[hour, boss]])).toHaveLength(2);
  });

  it("keeps unmatched boss-page items", () => {
    const rotation = raidItem(
      "leekduck:rotation",
      "Raikou in 5-star Raid Battles",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: [5], shadow: false, bosses: ["Raikou"] },
      "https://leekduck.com/events/raikou/",
    );
    const boss = raidItem(
      "leekduck:raid-boss:2026-12-23:entei",
      "Entei",
      "raid boss",
      "2026-12-23T06:00",
      "2026-12-28T20:00",
      { tiers: [5], shadow: false, bosses: ["Entei"] },
      "https://leekduck.com/raid-bosses/",
    );

    expect(mergeItems([[rotation, boss]])).toHaveLength(2);
  });
});
