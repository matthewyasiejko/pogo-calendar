import { describe, expect, it } from "vitest";
import type { CalendarItem } from "../../src/normalize";
import { groupRaidBosses, raidGridSummary, raidTierLabel } from "./raids";

function raidItem(
  id: string,
  title: string,
  tiers: Array<1 | 3 | 5 | "mega">,
  shadow: boolean,
  bosses: string[],
  end = "2027-01-12T20:00:00",
): CalendarItem {
  return {
    id,
    title,
    type: "raid boss",
    timeKind: "local",
    start: "2027-01-01T06:00:00",
    end,
    raid: { tiers, shadow, bosses },
    sources: [{ name: "Leek Duck", url: `https://leekduck.com/${id}` }],
  };
}

describe("groupRaidBosses", () => {
  it("groups Normal before Shadow and tiers in the requested order", () => {
    const result = groupRaidBosses([
      raidItem("normal-one", "Normal 1", [1], false, ["Normal One"]),
      raidItem("normal-mega", "Normal Mega", ["mega"], false, ["Mega"]),
      raidItem("shadow-five", "Shadow 5", [5], true, ["Shadow Five"]),
      raidItem("normal-three", "Normal 3", [3], false, ["Normal Three"]),
      raidItem("normal-five", "Normal 5", [5], false, ["Normal Five"]),
    ]);

    expect(result.map((kind) => kind.kind)).toEqual(["Normal", "Shadow"]);
    expect(result[0].tiers.map((tier) => raidTierLabel(tier.tier))).toEqual([
      "5-star",
      "Mega",
      "3-star",
      "1-star",
    ]);
    expect(result[1].tiers.map((tier) => raidTierLabel(tier.tier))).toEqual([
      "5-star",
    ]);
  });

  it("puts bosses with no known tier under Tier not listed", () => {
    const result = groupRaidBosses([
      raidItem("unknown", "Unknown", [], false, ["Unknown Boss"]),
    ]);

    expect(result[0].tiers[0].tier).toBeNull();
    expect(result[0].tiers[0].bosses[0].name).toBe("Unknown Boss");
  });

  it("deduplicates boss names across items", () => {
    const result = groupRaidBosses([
      raidItem("one", "One", [5], false, ["Same Boss"]),
      raidItem("two", "Two", [5], false, ["Same Boss"]),
    ]);

    expect(result[0].tiers[0].bosses).toHaveLength(1);
    expect(result[0].tiers[0].bosses[0].items).toHaveLength(2);
  });

  it("tracks mixed end dates for a tier heading", () => {
    const result = groupRaidBosses([
      raidItem("one", "One", [5], false, ["One"], "2027-01-12T20:00:00"),
      raidItem("two", "Two", [5], false, ["Two"], "2027-01-13T20:00:00"),
    ]);

    expect(result[0].tiers[0].endDates).toEqual([
      "2027-01-12T20:00:00",
      "2027-01-13T20:00:00",
    ]);
  });

  it("returns no groups for a day with no raids", () => {
    expect(groupRaidBosses([])).toEqual([]);
  });

  it("summarizes 5-star and Mega bosses for grid entries", () => {
    const summary = raidGridSummary([
      raidItem("three", "Three", [3], false, ["Three"]),
      raidItem("five", "Five", [5], false, ["Five"]),
      raidItem("mega", "Mega", ["mega"], true, ["Mega"]),
    ]);

    expect(summary).toBe("Raids: 5-star Five, Mega Mega");
  });
});
