import type { CalendarItem, RaidInfo } from "./normalize";

function normalizeTitle(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function overlaps(left: CalendarItem, right: CalendarItem): boolean {
  return (
    left.timeKind === right.timeKind &&
    left.start <= right.end &&
    right.start <= left.end
  );
}

function raidTierKey(item: CalendarItem): string {
  return item.raid?.tiers.includes("mega") ? "mega" : "normal";
}

function isRaidBossPageItem(item: CalendarItem): boolean {
  return item.id.includes(":raid-boss:");
}

function bossNameAppears(title: string, boss: string): boolean {
  const normalizedTitle = normalizeTitle(title);
  const normalizedBoss = normalizeTitle(boss);
  return (
    normalizedTitle.includes(normalizedBoss) ||
    normalizedBoss
      .split(" ")
      .filter((word) => word.length > 2)
      .every((word) => normalizedTitle.includes(word))
  );
}

function mergeRaidInfo(left: RaidInfo | undefined, right: RaidInfo): RaidInfo {
  return {
    tiers: [...new Set([...(left?.tiers ?? []), ...right.tiers])],
    shadow: (left?.shadow ?? false) || right.shadow,
    bosses: [...new Set([...(left?.bosses ?? []), ...right.bosses])],
  };
}

function foldRaidBosses(items: CalendarItem[]): CalendarItem[] {
  const remaining = items.map((item) => ({
    ...item,
    sources: [...item.sources],
  }));
  const bossItems = remaining.filter(isRaidBossPageItem);
  const foldedBosses = new Set<CalendarItem>();

  for (const boss of bossItems) {
    const rotation = remaining.find(
      (candidate) =>
        !isRaidBossPageItem(candidate) &&
        candidate.type === "raid boss" &&
        overlaps(candidate, boss) &&
        raidTierKey(candidate) === raidTierKey(boss) &&
        Boolean(candidate.raid?.shadow) === Boolean(boss.raid?.shadow) &&
        (boss.raid?.bosses ?? []).some((name) =>
          bossNameAppears(candidate.title, name),
        ),
    );
    if (!rotation) continue;

    rotation.raid = mergeRaidInfo(
      rotation.raid,
      boss.raid ?? { tiers: [], shadow: false, bosses: [boss.title] },
    );
    const sources = new Map(
      rotation.sources.map((source) => [source.url, source]),
    );
    for (const source of boss.sources) sources.set(source.url, source);
    rotation.sources = [...sources.values()];
    foldedBosses.add(boss);
  }

  return remaining.filter((item) => !foldedBosses.has(item));
}

export function mergeItems(groups: CalendarItem[][]): CalendarItem[] {
  const merged: CalendarItem[] = [];

  for (const item of foldRaidBosses(groups.flat())) {
    const duplicate = merged.find(
      (candidate) =>
        normalizeTitle(candidate.title) === normalizeTitle(item.title) &&
        overlaps(candidate, item),
    );

    if (!duplicate) {
      merged.push({ ...item, sources: [...item.sources] });
      continue;
    }

    const sources = new Map(
      duplicate.sources.map((source) => [source.url, source]),
    );
    for (const source of item.sources) sources.set(source.url, source);
    duplicate.sources = [...sources.values()];
  }

  return merged.sort((left, right) => left.start.localeCompare(right.start));
}
