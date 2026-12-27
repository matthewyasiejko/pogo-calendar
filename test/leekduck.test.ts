import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parseEventsListing, parseRaidBosses } from "../src/sources/leekduck";

const fixture = (name: string) =>
  readFileSync(join(process.cwd(), "test", "fixtures", name), "utf8");

describe("Leek Duck parsers", () => {
  it("parses event cards and a detail-like schedule from the listing fixture", () => {
    const items = parseEventsListing(fixture("leekduck-events.html"));
    expect(items.length).toBeGreaterThan(50);
    expect(items).toContainEqual(
      expect.objectContaining({
        title: "Winter Holiday 2026",
        type: "event",
        timeKind: "local",
        start: "2026-12-22T10:00:00",
        end: "2026-12-28T20:00:00",
        sources: [
          {
            name: "Leek Duck",
            url: "https://leekduck.com/events/winter-holiday-2026/",
          },
        ],
      }),
    );
  });

  it("parses current and shadow raid bosses", () => {
    const items = parseRaidBosses(fixture("leekduck-raid-bosses.html"));
    expect(items.length).toBeGreaterThanOrEqual(16);
    expect(items).toContainEqual(
      expect.objectContaining({
        title: "Dedenne wearing Holiday Attire",
        type: "raid boss",
        timeKind: "local",
        start: "2026-12-23T06:00",
        end: "2026-12-28T20:00",
      }),
    );
  });

  it("saved event detail fixture contains the structured schedule payload", () => {
    const html = fixture("leekduck-winter-holiday.html");
    expect(html).toContain("data-event-schedule-json");
    expect(html).toContain('"start":"2026-12-22T10:00:00"');
    expect(html).toContain('"end":"2026-12-28T20:00:00"');
  });
});
