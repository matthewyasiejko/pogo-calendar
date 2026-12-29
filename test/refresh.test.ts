import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { isStatusStale, runRefresh, type RefreshStatus } from "../src/refresh";

const now = new Date("2026-12-28T12:00:00.000Z");
const temporaryDirectories: string[] = [];

async function createDataDirectory(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "pogo-calendar-refresh-"));
  temporaryDirectories.push(directory);
  return directory;
}

afterEach(async () => {
  await Promise.all(
    temporaryDirectories
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("isStatusStale", () => {
  it("refreshes when status is missing or a successful run is over 24 hours old", () => {
    const recent: RefreshStatus = {
      lastRun: now.toISOString(),
      sources: {
        leekduck: {
          success: true,
          itemCount: 3,
          lastSuccess: new Date(
            now.getTime() - 24 * 60 * 60 * 1000,
          ).toISOString(),
          error: null,
        },
      },
    };
    const stale: RefreshStatus = {
      ...recent,
      sources: {
        leekduck: {
          ...recent.sources.leekduck,
          lastSuccess: new Date(
            now.getTime() - 24 * 60 * 60 * 1000 - 1,
          ).toISOString(),
        },
      },
    };

    expect(isStatusStale(null, now)).toBe(true);
    expect(isStatusStale(recent, now)).toBe(false);
    expect(isStatusStale(stale, now)).toBe(true);
  });

  it("treats a source without any recorded successful run as stale", () => {
    const status: RefreshStatus = {
      lastRun: now.toISOString(),
      sources: {
        leekduck: {
          success: false,
          itemCount: 0,
          lastSuccess: null,
          error: "Network unavailable",
        },
      },
    };

    expect(isStatusStale(status, now)).toBe(true);
  });
});

describe("runRefresh", () => {
  it("records the successful item count and last success time", async () => {
    const dataDir = await createDataDirectory();

    const status = await runRefresh({
      dataDir,
      cacheDir: join(dataDir, "cache"),
      now: () => now,
      fetchItems: async () => [
        {
          id: "leekduck:new",
          title: "New event",
          type: "event",
          timeKind: "local",
          start: "2026-12-28T10:00",
          end: "2026-12-28T11:00",
          sources: [
            { name: "Leek Duck", url: "https://leekduck.com/events/new/" },
          ],
        },
      ],
      fetchPokemonGoHubItems: async () => [],
    });

    expect(status.sources.leekduck).toEqual({
      success: true,
      itemCount: 1,
      lastSuccess: now.toISOString(),
      error: null,
    });
    expect(status.sources["pokemon-go-hub"]).toEqual({
      success: true,
      itemCount: 0,
      lastSuccess: now.toISOString(),
      error: null,
    });
  });

  it("keeps the last good events and records the failure", async () => {
    const dataDir = await createDataDirectory();
    const item = {
      id: "leekduck:previous",
      title: "Previous event",
      type: "event",
      timeKind: "local",
      start: "2026-12-28T10:00",
      end: "2026-12-28T11:00",
      sources: [{ name: "Leek Duck", url: "https://leekduck.com/events/" }],
    };
    await writeFile(
      join(dataDir, "events.json"),
      `${JSON.stringify([item])}\n`,
    );
    await writeFile(
      join(dataDir, "status.json"),
      `${JSON.stringify({
        lastRun: "2026-12-27T12:00:00.000Z",
        sources: {
          leekduck: { success: true, itemCount: 1, error: null },
        },
      })}\n`,
    );

    const status = await runRefresh({
      dataDir,
      cacheDir: join(dataDir, "cache"),
      now: () => now,
      fetchItems: async () => {
        throw new Error("Network unavailable");
      },
      fetchPokemonGoHubItems: async () => [
        {
          id: "pokemon-go-hub:other",
          title: "Other source event",
          type: "event",
          timeKind: "local",
          start: "2026-12-29T10:00",
          end: "2026-12-29T11:00",
          sources: [
            {
              name: "Pokémon GO Hub",
              url: "https://pokemongohub.net/post/event/other/",
            },
          ],
        },
      ],
    });

    expect(
      JSON.parse(await readFile(join(dataDir, "events.json"), "utf8")),
    ).toEqual([
      item,
      expect.objectContaining({
        id: "pokemon-go-hub:other",
        title: "Other source event",
      }),
    ]);
    expect(status.sources.leekduck).toEqual({
      success: false,
      itemCount: 1,
      lastSuccess: "2026-12-27T12:00:00.000Z",
      error: "Network unavailable",
    });
    expect(status.sources["pokemon-go-hub"]).toEqual({
      success: true,
      itemCount: 1,
      lastSuccess: now.toISOString(),
      error: null,
    });
    expect(
      JSON.parse(await readFile(join(dataDir, "status.json"), "utf8")),
    ).toEqual(status);
  });
});
