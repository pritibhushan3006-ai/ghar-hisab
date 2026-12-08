"use strict";
/**
 * Ghar Hisaab - pure helpers (no DOM access) shared by the app and the unit tests.
 * Money is in rupees rounded to 2 decimals; amounts are capped at MAX_AMOUNT.
 */
const MAX_AMOUNT = 1e9;
const DAY_MS = 864e5;
const GRACE_DAYS = 7; // a debt with no pay-by date counts as overdue after this many days

/** Escape text before inserting it into HTML (prevents XSS). */
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
/** Format a number as Indian-style rupees, e.g. 1234.5 -> "₹1,234.5". Sign is dropped. */
function fm(n) { return "₹" + new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(Math.abs(n)); }
/** Short unique id for entries. */
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
/** Today's local date as YYYY-MM-DD. */
function today() { return iso(new Date()); }
/** Add n days to a YYYY-MM-DD string. */
function addDays(day, n) { const d = new Date(day + "T00:00:00"); d.setDate(d.getDate() + n); return iso(d); }
/** Whole days from date a to date b. */
function daysBetween(a, b) { return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / DAY_MS); }
/** Parse an amount. Returns a positive number (2 dp) or null when invalid. */
function amt(v) { const n = Math.round(parseFloat(v) * 100) / 100; return isFinite(n) && n > 0 && n <= MAX_AMOUNT ? n : null; }
/** Net balance of a person: positive = they owe you, negative = you owe them. */
function bal(p) { return Math.round(p.tx.reduce(function (a, x) { return a + x.a; }, 0) * 100) / 100; }
/** Days overdue (0 if not overdue). Due = earliest pay-by date, else first "gave" date + GRACE_DAYS. */
function od(p, now) {
  if (bal(p) <= 0) return 0;
  const gave = p.tx.filter(function (x) { return x.a > 0; });
  if (!gave.length) return 0;
  const dated = gave.filter(function (x) { return x.u; }).map(function (x) { return x.u; }).sort();
  const due = dated.length ? dated[0] : addDays(gave.map(function (x) { return x.d; }).sort()[0], GRACE_DAYS);
  return Math.max(0, daysBetween(due, now || today()));
}
/** Digits only; 10 digits get the India code 91, a leading 0 is dropped. */
function normPhone(raw) {
  const d = String(raw).replace(/\D/g, "");
  if (d.length === 10) return "91" + d;
  if (d.length === 11 && d[0] === "0") return "91" + d.slice(1);
  return d;
}
/** A phone is valid when it has 10-13 digits. */
function validPhone(raw) { const n = String(raw).replace(/\D/g, "").length; return n >= 10 && n <= 13; }
/** Split a bill equally. `rounded` tells the UI to show the round-up hint. */
function splitBill(total, n) {
  const each = Math.round(total / n * 100) / 100, up = Math.ceil(total / n);
  return { each: each, up: up, total: up * n, rounded: up * n !== total && Math.abs(up - each) > 0.001 };
}
/** Validate and clean backup text. Returns {people, exp} or null if it is not a valid backup. */
function sanitize(text) {
  let o;
  try { if (typeof text !== "string" || text.length > 5e6) return null; o = JSON.parse(text); } catch (e) { return null; }
  if (!o || !Array.isArray(o.people) || !Array.isArray(o.exp)) return null;
  const okAmt = function (x) { return x && isFinite(x.a) && Math.abs(x.a) <= MAX_AMOUNT; };
  const date = function (d) { return /^\d{4}-\d\d-\d\d$/.test(d) ? d : today(); };
  const people = o.people.slice(0, 2000).filter(function (p) { return p && typeof p.n === "string" && Array.isArray(p.tx); }).map(function (p) {
    return {
      id: String(p.id || uid()), n: p.n.slice(0, 40), ph: String(p.ph || "").replace(/\D/g, "").slice(0, 13),
      tx: p.tx.slice(0, 5000).filter(okAmt).map(function (x) {
        return { id: String(x.id || uid()), a: +x.a, o: String(x.o || "").slice(0, 60), d: date(x.d), u: /^\d{4}-\d\d-\d\d$/.test(x.u) ? x.u : "" };
      })
    };
  });
  const exp = o.exp.slice(0, 20000).filter(okAmt).map(function (e) {
    return { id: String(e.id || uid()), a: +e.a, c: e.c >= 0 && e.c < 6 ? e.c | 0 : 5, o: String(e.o || "").slice(0, 60), d: date(e.d) };
  });
  return { people: people, exp: exp };
}
const Logic = { MAX_AMOUNT, esc, fm, uid, today, addDays, daysBetween, amt, bal, od, normPhone, validPhone, splitBill, sanitize };
if (typeof module !== "undefined" && module.exports) module.exports = Logic;
