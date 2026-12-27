import "./style.css";
import { calendarGreeting } from "./greeting";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("App root was not found");
}

app.innerHTML = `
  <main>
    <h1>pogo-calendar</h1>
    <p>${calendarGreeting()}</p>
  </main>
`;
