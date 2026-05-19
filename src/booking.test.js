import test from "node:test";
import assert from "node:assert/strict";

import {
  createInitialState,
  createSubmissionFromState,
  getBookingSummary,
  getSelectedServices,
  getServiceOptions,
  sanitizeBookingInput,
  setFilter,
  toggleServiceSelection
} from "./booking.js";

test("setFilter falls back to All when given an unknown filter", () => {
  const state = createInitialState();

  assert.equal(setFilter(state, "Unknown").activeFilter, "All");
  assert.equal(setFilter(state, "Pedicures").activeFilter, "Pedicures");
});

test("getServiceOptions narrows services to the active category", () => {
  const state = setFilter(createInitialState(), "Manicures");
  const services = getServiceOptions(state);

  assert.equal(services.length, 2);
  assert(services.every((service) => service.category === "Manicures"));
});

test("toggleServiceSelection adds and removes services", () => {
  const state = createInitialState();
  const withAdded = toggleServiceSelection(state, "spa-pedi");
  const withRemoved = toggleServiceSelection(withAdded, "gel-mani");

  assert(withAdded.selectedServiceIds.includes("spa-pedi"));
  assert(!withRemoved.selectedServiceIds.includes("gel-mani"));
});

test("getBookingSummary totals selected service count, time, and price", () => {
  const state = {
    ...createInitialState(),
    selectedServiceIds: ["gel-mani", "art-upgrade"]
  };
  const summary = getBookingSummary(state);

  assert.equal(summary.serviceCountLabel, "2 selected");
  assert.equal(summary.durationLabel, "70 min");
  assert.equal(summary.priceLabel, "$62.00");
});

test("sanitizeBookingInput trims fields and validates contact method", () => {
  const booking = sanitizeBookingInput({
    name: "  Maya  ",
    phone: " 555-222-1111 ",
    date: "2026-05-20",
    time: "1:00 PM",
    artist: "Amy",
    contactMethod: "Carrier pigeon",
    notes: "  French tip please "
  });

  assert.equal(booking.name, "Maya");
  assert.equal(booking.phone, "555-222-1111");
  assert.equal(booking.contactMethod, "Text");
  assert.equal(booking.notes, "French tip please");
});

test("createSubmissionFromState includes selected services and estimate labels", () => {
  const baseState = createInitialState();
  const state = {
    ...baseState,
    selectedServiceIds: ["classic-mani", "express-pedi"],
    booking: {
      ...baseState.booking,
      name: "Ava",
      phone: "555-777-8888"
    }
  };
  const submission = createSubmissionFromState(state);

  assert.deepEqual(submission.services, ["Classic Manicure", "Express Pedicure"]);
  assert.equal(submission.estimatedPrice, "$75.00");
  assert.equal(submission.estimatedDuration, "75 min");
});

test("getSelectedServices returns the current chosen service records", () => {
  const state = {
    ...createInitialState(),
    selectedServiceIds: ["builder-overlay"]
  };

  assert.deepEqual(getSelectedServices(state).map((service) => service.name), [
    "Builder Gel Overlay"
  ]);
});
