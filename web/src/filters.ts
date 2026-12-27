import type { CalendarItem, ItemType } from "../../src/normalize";

export function availableTypes(items: CalendarItem[]): ItemType[] {
  return [...new Set(items.map((item) => item.type))];
}

export function allTypesEnabled(types: ItemType[]): Set<ItemType> {
  return new Set(types);
}

export function toggleType(
  activeTypes: Set<ItemType>,
  type: ItemType,
  enabled: boolean,
): Set<ItemType> {
  const next = new Set(activeTypes);
  if (enabled) next.add(type);
  else next.delete(type);
  return next;
}

export function filterItems(
  items: CalendarItem[],
  activeTypes: Set<ItemType>,
): CalendarItem[] {
  return items.filter((item) => activeTypes.has(item.type));
}
