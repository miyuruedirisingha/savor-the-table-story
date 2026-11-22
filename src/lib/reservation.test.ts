import { describe, expect, it } from "vitest";

import { filterMenu, menuItems } from "@/data/savor";
import { getTimeSlots, validateReservation, type ReservationValues } from "./reservation";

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

  it("only offers times within opening hours (weekday 11:00–21:00, weekend 10:00–22:00)", () => {
    const weekday = getTimeSlots("2026-11-23");
    const weekend = getTimeSlots("2026-11-28");
    expect([weekday[0], weekday.at(-1)]).toEqual(["11:00", "21:00"]);
    expect([weekend[0], weekend.at(-1)]).toEqual(["10:00", "22:00"]);
    expect(validateReservation({ ...valid, time: "10:00" }, today).errors.time).toBeDefined();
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
