import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { normalizeItems, type CalendarItem } from "./normalize";
import { fetchLeekDuck } from "./sources/leekduck";

interface Status {
  lastRun: string;
  sources: Record<
    string,
    { success: boolean; itemCount: number; error: string | null }
  >;
}

async function readLastGood(path: string): Promise<CalendarItem[]> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as CalendarItem[];
  } catch {
    return [];
  }
}

async function main(): Promise<void> {
  const dataDir = join(process.cwd(), "data");
  const cacheDir = join(process.cwd(), ".cache", "leekduck");
  await mkdir(dataDir, { recursive: true });
  await mkdir(cacheDir, { recursive: true });

  const eventsPath = join(dataDir, "events.json");
  const statusPath = join(dataDir, "status.json");
  let items: CalendarItem[] = await readLastGood(eventsPath);
  let sourceStatus: Status["sources"]["leekduck"];

  try {
    const rawItems = await fetchLeekDuck({
      cacheDir,
      force: process.env.FORCE_REFRESH === "1",
      delayMs: 250,
    });
    items = normalizeItems(rawItems);
    sourceStatus = { success: true, itemCount: items.length, error: null };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    sourceStatus = {
      success: false,
      itemCount: items.length,
      error: message,
    };
  }

  const status: Status = {
    lastRun: new Date().toISOString(),
    sources: { leekduck: sourceStatus },
  };

  await writeFile(eventsPath, `${JSON.stringify(items, null, 2)}\n`);
  await writeFile(statusPath, `${JSON.stringify(status, null, 2)}\n`);
  console.log(
    `leekduck: ${sourceStatus.success ? "success" : "failure"}, ${sourceStatus.itemCount} items${sourceStatus.error ? `, ${sourceStatus.error}` : ""}`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
