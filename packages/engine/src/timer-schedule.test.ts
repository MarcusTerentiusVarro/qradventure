import { describe, expect, it } from "vitest";
import {
  computeTimerExpiresAt,
  formatTimerTimeForPlayer,
  roundInstantToNearestMinute,
} from "./timer-schedule.js";

function localMs(hour: number, minute: number, second: number): number {
  return new Date(2026, 5, 7, hour, minute, second, 0).getTime();
}

describe("timer schedule", () => {
  it("rounds to the nearest minute", () => {
    expect(new Date(roundInstantToNearestMinute(localMs(10, 43, 10))).getMinutes()).toBe(43);
    expect(new Date(roundInstantToNearestMinute(localMs(10, 43, 10))).getSeconds()).toBe(0);

    const up = new Date(roundInstantToNearestMinute(localMs(10, 43, 40)));
    expect(up.getMinutes()).toBe(44);
    expect(up.getSeconds()).toBe(0);
  });

  it("adds full-minute duration from rounded start", () => {
    const fromTen = new Date(computeTimerExpiresAt(2, localMs(10, 43, 10)));
    expect(fromTen.getMinutes()).toBe(45);
    expect(fromTen.getSeconds()).toBe(0);

    const fromForty = new Date(computeTimerExpiresAt(2, localMs(10, 43, 40)));
    expect(fromForty.getMinutes()).toBe(46);
    expect(fromForty.getSeconds()).toBe(0);
  });

  it("formats time without seconds", () => {
    const text = formatTimerTimeForPlayer(new Date(2026, 5, 7, 10, 45, 59).toISOString());
    expect(text).not.toMatch(/:59/);
    expect(text).toMatch(/45/);
  });
});