import { mkdir, readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve, join } from "node:path";
import { normalizeItems, type CalendarItem, type RawItem } from "./normalize";
import { fetchLeekDuck, type FetchOptions } from "./sources/leekduck";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface SourceStatus {
  success: boolean;
  itemCount: number;
  lastSuccess: string | null;
  error: string | null;
}

export interface RefreshStatus {
  lastRun: string;
  sources: Record<string, SourceStatus>;
}

interface RefreshOptions {
  dataDir?: string;
  cacheDir?: string;
  now?: () => Date;
  force?: boolean;
  fetchItems?: (options: FetchOptions) => Promise<RawItem[]>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readEvents(path: string): Promise<CalendarItem[]> {
  let contents: string;
  try {
    contents = await readFile(path, "utf8");
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") return [];
    throw error;
  }

  const items: unknown = JSON.parse(contents);
  if (!Array.isArray(items)) throw new Error(`Expected an array in ${path}`);
  return items as CalendarItem[];
}

export async function readRefreshStatus(
  path = join(process.cwd(), "data", "status.json"),
): Promise<RefreshStatus | null> {
  let contents: string;
  try {
    contents = await readFile(path, "utf8");
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") return null;
    throw error;
  }

  const value: unknown = JSON.parse(contents);
  if (!isRecord(value) || typeof value.lastRun !== "string")
    throw new Error(`Invalid refresh status in ${path}`);
  if (!isRecord(value.sources))
    throw new Error(`Invalid source status in ${path}`);

  const sources: Record<string, SourceStatus> = {};
  for (const [name, source] of Object.entries(value.sources)) {
    if (
      !isRecord(source) ||
      typeof source.success !== "boolean" ||
      typeof source.itemCount !== "number" ||
      (source.error !== null && typeof source.error !== "string")
    ) {
      throw new Error(`Invalid status for source "${name}" in ${path}`);
    }
    const lastSuccess =
      source.lastSuccess === undefined
        ? source.success
          ? value.lastRun
          : null
        : source.lastSuccess;
    if (lastSuccess !== null && typeof lastSuccess !== "string")
      throw new Error(`Invalid last success for source "${name}" in ${path}`);
    sources[name] = {
      success: source.success,
      itemCount: source.itemCount,
      lastSuccess,
      error: source.error,
    };
  }
  return { lastRun: value.lastRun, sources };
}

export function isStatusStale(
  status: RefreshStatus | null,
  now = new Date(),
): boolean {
  if (!status) return true;
  const sources = Object.values(status.sources);
  if (sources.length === 0) return true;

  const currentTime = now.getTime();
  return sources.some((source) => {
    if (!source.lastSuccess) return true;
    const lastSuccessTime = Date.parse(source.lastSuccess);
    return (
      !Number.isFinite(lastSuccessTime) ||
      currentTime - lastSuccessTime > DAY_MS
    );
  });
}

export async function runRefresh(
  options: RefreshOptions = {},
): Promise<RefreshStatus> {
  const dataDir = options.dataDir ?? join(process.cwd(), "data");
  const cacheDir =
    options.cacheDir ?? join(process.cwd(), ".cache", "leekduck");
  const now = options.now ?? (() => new Date());
  const eventsPath = join(dataDir, "events.json");
  const statusPath = join(dataDir, "status.json");
  await mkdir(dataDir, { recursive: true });
  await mkdir(cacheDir, { recursive: true });

  const items = await readEvents(eventsPath);
  const previousStatus = await readRefreshStatus(statusPath);
  const previousSourceStatus = previousStatus?.sources.leekduck;
  let updatedItems = items;
  let sourceStatus: SourceStatus;

  try {
    const rawItems = await (options.fetchItems ?? fetchLeekDuck)({
      cacheDir,
      force: options.force ?? process.env.FORCE_REFRESH === "1",
      delayMs: 250,
    });
    updatedItems = normalizeItems(rawItems);
    const timestamp = now().toISOString();
    sourceStatus = {
      success: true,
      itemCount: updatedItems.length,
      lastSuccess: timestamp,
      error: null,
    };
  } catch (error) {
    sourceStatus = {
      success: false,
      itemCount: items.length,
      lastSuccess:
        previousSourceStatus?.lastSuccess ??
        (previousSourceStatus?.success
          ? (previousStatus?.lastRun ?? null)
          : null),
      error: error instanceof Error ? error.message : String(error),
    };
  }

  const status: RefreshStatus = {
    lastRun: now().toISOString(),
    sources: { leekduck: sourceStatus },
  };

  await writeFile(eventsPath, `${JSON.stringify(updatedItems, null, 2)}\n`);
  await writeFile(statusPath, `${JSON.stringify(status, null, 2)}\n`);
  console.log(
    `leekduck: ${sourceStatus.success ? "success" : "failure"}, ${sourceStatus.itemCount} items${sourceStatus.error ? `, ${sourceStatus.error}` : ""}`,
  );
  return status;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  runRefresh().catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
}
