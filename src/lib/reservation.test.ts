import { describe, expect, it } from "vitest";

import { filterMenu, menuItems } from "@/data/savor";
import {
  getAvailableSlots,
  getRestaurantNow,
  getTimeSlots,
  validateReservation,
  type ReservationValues,
} from "./reservation";

const today = "2026-11-23"; // a Monday
const valid: ReservationValues = {
  name: "Sarah Perera",
  email: "sarah@example.com",
  phone: "+94 77 123 4567",
  date: "2026-11-25",
  time: "19:00",
  guests: "2",
  requests: "",
};

describe("reservation form rules", () => {
  it("accepts a complete, valid reservation", () => {
    expect(validateReservation(valid, today).success).toBe(true);
  });

  it("rejects a date in the past", () => {
    const r = validateReservation({ ...valid, date: "2026-11-22" }, today);
    expect(r.success).toBe(false);
    expect(r.errors.date).toBe("Please choose today or a future date");
  });

  it("allows booking for today", () => {
    expect(validateReservation({ ...valid, date: today }, today).success).toBe(true);
  });

  it("rejects an invalid email format", () => {
    const r = validateReservation({ ...valid, email: "sarah@" }, today);
    expect(r.errors.email).toBe("Please enter a valid email address");
  });

  it("requires name, email, phone, date, time and guests", () => {
    const empty = { name: "", email: "", phone: "", date: "", time: "", guests: "", requests: "" };
    const r = validateReservation(empty, today);
    expect(Object.keys(r.errors).sort()).toEqual(
      ["date", "email", "guests", "name", "phone", "time"].sort(),
    );
  });

  it("only offers times within opening hours (weekday 10:00–20:00, weekend 11:00–20:00)", () => {
    const weekday = getTimeSlots("2026-11-23");
    const weekend = getTimeSlots("2026-11-28");
    expect([weekday[0], weekday.at(-1)]).toEqual(["10:00", "20:00"]);
    expect([weekend[0], weekend.at(-1)]).toEqual(["11:00", "20:00"]);
    expect(
      validateReservation({ ...valid, date: "2026-11-23", time: "09:30" }, today).errors.time,
    ).toBeDefined();
    expect(
      validateReservation({ ...valid, date: "2026-11-28", time: "10:30" }, today).errors.time,
    ).toBeDefined();
    expect(
      validateReservation({ ...valid, date: "2026-11-23", time: "20:30" }, today).errors.time,
    ).toBeDefined();
  });
});

describe("restaurant time (Colombo, UTC+5:30)", () => {
  it("converts a server time in UTC to Colombo date and time", () => {
    // 14:30 UTC = 20:00 in Colombo
    expect(getRestaurantNow(new Date("2026-12-02T14:30:00Z"))).toEqual({
      date: "2026-12-02",
      minutes: 20 * 60,
    });
  });

  it("moves to the next day after 18:30 UTC (midnight in Colombo)", () => {
    expect(getRestaurantNow(new Date("2026-12-02T18:30:00Z"))).toEqual({
      date: "2026-12-03",
      minutes: 0,
    });
    expect(getRestaurantNow(new Date("2026-12-02T19:00:00Z"))).toEqual({
      date: "2026-12-03",
      minutes: 30,
    });
  });
});

describe("booking for today", () => {
  const wednesday = "2026-12-02";

  it("hides times that have passed or are less than 1 hour away", () => {
    const slots = getAvailableSlots(wednesday, { date: wednesday, minutes: 12 * 60 + 10 });
    expect(slots[0]).toBe("13:30");
    expect(slots.at(-1)).toBe("20:00");
  });

  it("offers every time on a future date", () => {
    const slots = getAvailableSlots("2026-12-03", { date: wednesday, minutes: 20 * 60 });
    expect(slots).toEqual(getTimeSlots("2026-12-03"));
  });

  it("offers nothing late in the evening", () => {
    expect(getAvailableSlots(wednesday, { date: wednesday, minutes: 20 * 60 + 30 })).toEqual([]);
  });

  it("rejects a time that has already passed today", () => {
    const r = validateReservation({ ...valid, date: wednesday, time: "11:00" }, wednesday, 14 * 60);
    expect(r.success).toBe(false);
    expect(r.errors.time).toBe("Please choose a time at least 1 hour from now");
  });

  it("accepts a time at least 1 hour away", () => {
    const r = validateReservation({ ...valid, date: wednesday, time: "19:00" }, wednesday, 14 * 60);
    expect(r.success).toBe(true);
  });

  it("does not apply the 1 hour rule to future dates", () => {
    const r = validateReservation(
      { ...valid, date: "2026-12-03", time: "11:00" },
      wednesday,
      20 * 60,
    );
    expect(r.success).toBe(true);
  });
});

describe("input limits", () => {
  it("rejects a name longer than 100 characters", () => {
    const r = validateReservation({ ...valid, name: "A".repeat(101) }, today);
    expect(r.errors.name).toBe("Please keep your name under 100 characters");
  });

  it("rejects an email longer than 254 characters", () => {
    const r = validateReservation({ ...valid, email: `${"a".repeat(250)}@example.com` }, today);
    expect(r.errors.email).toBeDefined();
  });

  it("treats a requests box with only spaces as empty", () => {
    const r = validateReservation({ ...valid, requests: "     " }, today);
    expect(r.success).toBe(true);
    expect(r.success && r.data.requests).toBe("");
  });
});

describe("menu filter", () => {
  it("shows only main courses when that category is chosen", () => {
    expect(filterMenu(menuItems, "Main Courses").map((i) => i.name)).toEqual([
      "Grilled Chicken Steak",
      "Classic Beef Burger",
      "Creamy Mushroom Pasta",
    ]);
  });

  it("shows all six dishes for All", () => {
    expect(filterMenu(menuItems, "All")).toHaveLength(6);
  });
});
