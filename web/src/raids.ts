import type { CalendarItem } from "../../src/normalize";

export type RaidKind = "Normal" | "Shadow";
export type RaidTier = 1 | 3 | 5 | "mega" | null;

export interface RaidBossGroup {
  name: string;
  items: CalendarItem[];
  endDates: string[];
}

export interface RaidTierGroup {
  tier: RaidTier;
  bosses: RaidBossGroup[];
  endDates: string[];
}

export interface RaidKindGroup {
  kind: RaidKind;
  tiers: RaidTierGroup[];
}

const TIER_ORDER: RaidTier[] = [5, "mega", 3, 1, null];
const TIER_LABELS: Record<Exclude<RaidTier, null>, string> = {
  5: "5-star",
  mega: "Mega",
  3: "3-star",
  1: "1-star",
};

export function raidTierLabel(tier: RaidTier): string {
  return tier === null ? "Tier not listed" : TIER_LABELS[tier];
}

export function raidBossItems(items: CalendarItem[]): CalendarItem[] {
  return items.filter((item) => item.type === "raid boss");
}

function bossNames(item: CalendarItem): string[] {
  return item.raid?.bosses?.length
    ? item.raid.bosses
    : item.title.trim()
      ? [item.title.trim()]
      : [];
}

function uniqueDates(items: CalendarItem[]): string[] {
  return [...new Set(items.map((item) => item.end))];
}

export function groupRaidBosses(items: CalendarItem[]): RaidKindGroup[] {
  const grouped = new Map<
    RaidKind,
    Map<RaidTier, Map<string, RaidBossGroup>>
  >();

  for (const item of raidBossItems(items)) {
    const kind: RaidKind = item.raid?.shadow ? "Shadow" : "Normal";
    const tiers: RaidTier[] =
      item.raid && item.raid.tiers.length > 0 ? item.raid.tiers : [null];
    const kindGroups = grouped.get(kind) ?? new Map();
    grouped.set(kind, kindGroups);

    for (const tier of tiers) {
      const tierGroups = kindGroups.get(tier) ?? new Map();
      kindGroups.set(tier, tierGroups);
      for (const name of bossNames(item)) {
        const key = name.trim().toLowerCase();
        const existing = tierGroups.get(key);
        if (existing) {
          existing.items.push(item);
          existing.endDates = uniqueDates(existing.items);
        } else {
          tierGroups.set(key, {
            name: name.trim(),
            items: [item],
            endDates: [item.end],
          });
        }
      }
    }
  }

  return (["Normal", "Shadow"] as const)
    .filter((kind) => grouped.has(kind))
    .map((kind) => {
      const kindGroups = grouped.get(kind) ?? new Map();
      return {
        kind,
        tiers: TIER_ORDER.filter((tier) => kindGroups.has(tier)).map((tier) => {
          const bosses = [...(kindGroups.get(tier)?.values() ?? [])];
          return {
            tier,
            bosses,
            endDates: uniqueDates(bosses.flatMap((boss) => boss.items)),
          };
        }),
      };
    });
}

export function raidGridSummary(items: CalendarItem[]): string {
  const names = groupRaidBosses(items)
    .flatMap((kind) =>
      kind.tiers
        .filter((tier) => tier.tier === 5 || tier.tier === "mega")
        .flatMap((tier) =>
          tier.bosses.map((boss) => `${raidTierLabel(tier.tier)} ${boss.name}`),
        ),
    )
    .filter((name, index, all) => all.indexOf(name) === index);

  return names.length > 0 ? `Raids: ${names.join(", ")}` : "Raids";
}
