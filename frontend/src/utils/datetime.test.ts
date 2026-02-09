import { describe, expect, it } from "vitest";
import {
  formatDateTime,
  formatLocalDateTime,
  formatSlot,
  isSameDay,
  startOfDay
} from "@/utils/datetime";

describe("datetime utilities", () => {
  it("returns empty string when datetime input is empty", () => {
    expect(formatDateTime("", "en-US")).toBe("");
  });

  it("formats local datetime string in API shape", () => {
    const value = new Date(2026, 0, 5, 14, 30, 45);
    expect(formatLocalDateTime(value)).toBe("2026-01-05T14:30:00");
  });

  it("normalizes to start of day", () => {
    const value = new Date(2026, 0, 5, 14, 30, 45);
    const result = startOfDay(value);
    expect(result.getHours()).toBe(0);
    expect(result.getMinutes()).toBe(0);
    expect(result.getSeconds()).toBe(0);
  });

  it("compares dates by day only", () => {
    expect(isSameDay(new Date(2026, 0, 5, 9, 0), new Date(2026, 0, 5, 18, 15))).toBe(true);
    expect(isSameDay(new Date(2026, 0, 5), new Date(2026, 0, 6))).toBe(false);
  });

  it("formats slot values", () => {
    expect(formatSlot(540)).toBe("9:00");
    expect(formatSlot(1170)).toBe("19:30");
  });
});
