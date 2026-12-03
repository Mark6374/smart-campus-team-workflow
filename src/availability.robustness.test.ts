import { describe, expect, it } from "vitest";
import { checkAvailability } from "./availability";
import { SAMPLE_ROOMS } from "./roomData";
import type { Interval } from "./types";

// Practice #10 regression tests for risk R1 (non-finite / fractional input
// must never be reported as "available"). Existing T01–T17 are untouched.
const room = SAMPLE_ROOMS[0]; // A101
const make = (start: number, end: number): Interval => ({ start, end, bookedBy: "probe" });

describe("checkAvailability: malformed numeric input (R1)", () => {
  it.each([
    ["NaN start and end", make(NaN, NaN)],
    ["NaN start", make(NaN, 700)],
    ["NaN end", make(700, NaN)],
    ["fractional minutes", make(600.5, 660.5)],
    ["Infinity end", make(700, Infinity)],
  ])("rejects %s", (_label, candidate) => {
    const decision = checkAvailability(room, candidate, 0);
    expect(decision.status).toBe("unavailable");
  });

  it("does not mutate the room while rejecting malformed input", () => {
    const before = JSON.stringify(room);
    checkAvailability(room, make(NaN, NaN), 0);
    expect(JSON.stringify(room)).toBe(before);
  });
});
