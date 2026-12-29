import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchLeekDuck,
  parseEventsListing,
  parseRaidBosses,
} from "../src/sources/leekduck";

const fixture = (name: string) =>
  readFileSync(join(process.cwd(), "test", "fixtures", name), "utf8");

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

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

describe("Leek Duck request timeout", () => {
  it("bounds each page request to 12 seconds", async () => {
    const timeout = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(new AbortController().signal);
    const fetchMock = vi
      .fn()
      .mockImplementation(async () => new Response("<html></html>"));
    vi.stubGlobal("fetch", fetchMock);

    await fetchLeekDuck({ delayMs: 0 });

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(timeout).toHaveBeenCalledTimes(2);
    expect(timeout).toHaveBeenCalledWith(12_000);
  });
});
