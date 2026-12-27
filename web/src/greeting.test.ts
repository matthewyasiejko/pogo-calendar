import { describe, expect, it } from "vitest";
import { calendarGreeting } from "./greeting";

describe("calendarGreeting", () => {
  it("returns the hello message", () => {
    expect(calendarGreeting()).toBe("Hello! pogo-calendar is ready.");
  });
});
