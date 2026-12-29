import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchPokemonGoHub,
  parseEventsFeed,
} from "../src/sources/pokemon-go-hub";

const fixture = (name: string) =>
  readFileSync(join(process.cwd(), "test", "fixtures", name), "utf8");

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Pokémon GO Hub parser", () => {
  it("parses event posts from the RSS feed", () => {
    expect(parseEventsFeed(fixture("pogo-hub-events.xml"))).toContainEqual(
      expect.objectContaining({
        title: "Pokémon GO Chingling Hatch Day (December 2026)",
        type: "event",
        timeKind: "local",
        start: "2026-12-26T11:00",
        end: "2026-12-26T17:00",
        sources: [
          {
            name: "Pokémon GO Hub",
            url: "https://pokemongohub.net/post/event/pokemon-go-chingling-hatch-day-december-2026/",
          },
        ],
      }),
    );
  });
});

describe("Pokémon GO Hub request timeout", () => {
  it("bounds the feed request to 12 seconds", async () => {
    const timeout = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(new AbortController().signal);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("<rss></rss>")),
    );

    await fetchPokemonGoHub();

    expect(timeout).toHaveBeenCalledWith(12_000);
  });
});
