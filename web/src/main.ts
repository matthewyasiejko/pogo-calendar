import "./style.css";
import type { CalendarItem } from "../../src/normalize";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) throw new Error("App root was not found");
const appRoot = app;

function formatDate(value: string): string {
  if (!value.includes("Z") && !/[+-]\d\d:\d\d$/.test(value)) {
    const [year, month, day] = value.slice(0, 10).split("-").map(Number);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(year, month - 1, day));
  }
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York",
  }).format(date);
}

async function load(): Promise<void> {
  appRoot.innerHTML =
    "<main><h1>Upcoming Pokémon GO items</h1><p>Loading…</p></main>";
  const response = await fetch(`${import.meta.env.BASE_URL}events.json`);
  if (!response.ok)
    throw new Error(`Could not load events (${response.status})`);
  const items = (await response.json()) as CalendarItem[];
  items.sort((a, b) => a.start.localeCompare(b.start));

  appRoot.innerHTML = `
    <main>
      <h1>Upcoming Pokémon GO items</h1>
      <ul class="event-list">
        ${items
          .map(
            (item) => `
              <li>
                <div class="item-heading">
                  <a href="${item.sources[0].url}" target="_blank" rel="noopener noreferrer">${item.title}</a>
                  <span>${item.type}</span>
                </div>
                <p>${formatDate(item.start)} — ${formatDate(item.end)}</p>
              </li>`,
          )
          .join("")}
      </ul>
    </main>`;
}

load().catch((error: unknown) => {
  appRoot.innerHTML = `<main><h1>Upcoming Pokémon GO items</h1><p>Could not load data: ${error instanceof Error ? error.message : String(error)}</p></main>`;
});
