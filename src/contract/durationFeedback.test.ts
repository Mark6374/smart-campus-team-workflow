/**
 * Practice #14 — regression tests for Issue #1 / Issue #2:
 * clear feedback for a duration longer than 120 minutes.
 * Uses only the shared fictional fixture (now 08:00, bookings 09:00–10:00, 13:00–14:00).
 */
import { describe, it, expect } from "vitest";
import { evaluateContract } from "./contract";
import { SHARED_BOOKINGS, SHARED_CURRENT_TIME } from "./sharedFixture";

const check = (startTime: string, duration: string | number, blocked = false) =>
  evaluateContract({
    startTime,
    duration,
    blocked,
    bookings: SHARED_BOOKINGS,
    currentTime: SHARED_CURRENT_TIME,
  });

describe("Issue #2: 121-minute request regression", () => {
  it("121 minutes is rejected with DURATION_TOO_LONG (decision unchanged)", () => {
    const out = check("10:30", "121");
    expect(out.available).toBe(false);
    expect(out.reasonCode).toBe("DURATION_TOO_LONG");
  });

  it("message names the requested value, the limit and the allowed range", () => {
    const { message } = check("10:30", "121");
    expect(message).toContain("121 minutes");
    expect(message).toContain("120 minutes");
    expect(message).toContain("between 1 and 120");
  });

  it("message reflects the actual requested value, not a hard-coded 121", () => {
    expect(check("10:30", "180").message).toContain("180 minutes");
  });

  it("very large values are not echoed with lost precision (AI review finding S2)", () => {
    for (const huge of ["99999999999999999999", "1000000000000000000000000"]) {
      const out = check("10:30", huge);
      expect(out.reasonCode).toBe("DURATION_TOO_LONG");
      expect(out.message).not.toMatch(/e\+|100000000000000000000/);
      expect(out.message).toContain("between 1 and 120");
    }
  });
});

describe("Duration boundaries stay unchanged (AC2)", () => {
  it("0 minutes -> INVALID_DURATION", () => {
    const out = check("10:30", "0");
    expect(out.available).toBe(false);
    expect(out.reasonCode).toBe("INVALID_DURATION");
  });

  it("120 minutes -> accepted (10:30–12:30 is free)", () => {
    const out = check("10:30", "120");
    expect(out.available).toBe(true);
    expect(out.reasonCode).toBe("AVAILABLE");
  });
});

describe("Retest: overlap, blocked room, adjacent interval (AC3, AC4)", () => {
  it("overlap 09:30 + 60 -> OVERLAP", () => {
    expect(check("09:30", "60").reasonCode).toBe("OVERLAP");
  });

  it("blocked room -> ROOM_BLOCKED", () => {
    expect(check("10:30", "60", true).reasonCode).toBe("ROOM_BLOCKED");
  });

  it("adjacent 10:00 + 60 (starts when a booking ends) -> AVAILABLE", () => {
    expect(check("10:00", "60").reasonCode).toBe("AVAILABLE");
  });
});

describe("Existing bookings remain unchanged (AC5)", () => {
  it("fixture is deep-equal before/after the checks and stays frozen", () => {
    const before = structuredClone(SHARED_BOOKINGS);
    for (const d of ["0", "120", "121"]) check("10:30", d);
    check("09:30", "60");
    check("10:30", "60", true);
    expect(SHARED_BOOKINGS).toEqual(before);
    expect(Object.isFrozen(SHARED_BOOKINGS)).toBe(true);
  });
});
