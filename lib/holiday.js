// lib/holiday.js — holiday break date checks (server-safe)
// Lagos time (UTC+1). Closed from 18 Dec; normal again from the start of 12 Jan.
const CLOSED_FROM = new Date("2026-12-14T00:00:00+01:00");
const RESUMES_AT = new Date("2027-01-12T00:00:00+01:00");

export const isHolidayBreak = (now = new Date()) => now >= CLOSED_FROM && now < RESUMES_AT;
