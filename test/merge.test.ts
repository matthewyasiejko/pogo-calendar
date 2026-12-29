import { describe, expect, it } from "vitest";
import { mergeItems } from "../src/merge";
import type { CalendarItem } from "../src/normalize";

const item = (
  id: string,
  title: string,
  start: string,
  end: string,
  sourceName: string,
  sourceUrl: string,
): CalendarItem => ({
  id,
  title,
  type: "event",
  timeKind: "local",
  start,
  end,
  sources: [{ name: sourceName, url: sourceUrl }],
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
});
