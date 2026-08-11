import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount) {
  const n = Number(amount) || 0;
  const fixed = Math.abs(n).toFixed(2);
  const [whole, dec] = fixed.split(".");
  const withCommas = indianGroup(whole);
  const sign = n < 0 ? "-" : "";
  return `${sign}₹${withCommas}.${dec}`;
}

function indianGroup(whole) {
  if (whole.length <= 3) return whole;
  const last3 = whole.slice(-3);
  const rest = whole.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${rest},${last3}`;
}

/** Deterministic date label — avoids SSR/CSR locale mismatches */
export function formatDate(iso) {
  if (!iso) return "—";
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
  if (dateOnly) {
    const y = dateOnly[1];
    const m = Number(dateOnly[2]);
    const d = dateOnly[3];
    return `${d} ${MONTHS[m - 1]} ${y}`;
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const ist = toIstParts(d);
  return `${String(ist.day).padStart(2, "0")} ${MONTHS[ist.month]} ${ist.year}`;
}

export function formatTimeIST(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const ist = toIstParts(d);
  return `${pad(ist.hour)}:${pad(ist.minute)}:${pad(ist.second)}`;
}

export function formatClockIST(date) {
  const ist = toIstParts(date);
  return {
    time: `${pad(ist.hour)}:${pad(ist.minute)}:${pad(ist.second)}`,
    date: `${WEEKDAYS[ist.weekday]}, ${pad(ist.day)} ${MONTHS[ist.month]} ${ist.year}`,
  };
}

/** Local calendar YYYY-MM-DD (call only in browser after mount) */
export function todayLocalISO() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36)}`;
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function toIstParts(date) {
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  const ist = new Date(utc + 5.5 * 60 * 60000);
  return {
    year: ist.getFullYear(),
    month: ist.getMonth(),
    day: ist.getDate(),
    hour: ist.getHours(),
    minute: ist.getMinutes(),
    second: ist.getSeconds(),
    weekday: ist.getDay(),
  };
}
