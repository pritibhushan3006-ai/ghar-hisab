"use strict";
// Unit tests for logic.js. Run: npm test   (Node 18+, no dependencies)
const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logic.js");

const person = (txs) => ({ n: "P", tx: txs.map((x, i) => Object.assign({ id: "t" + i, o: "", d: L.today(), u: "" }, x)) });

test("amt accepts valid amounts and rounds to 2 decimals", () => {
  assert.equal(L.amt("900"), 900);
  assert.equal(L.amt("200.456"), 200.46);
  assert.equal(L.amt("1e9"), 1e9);
});
test("amt rejects zero, negative, empty, text and huge values", () => {
  for (const v of ["0", "-5", "", "abc", "1e12", "Infinity", "NaN"]) assert.equal(L.amt(v), null, v);
});
test("fm formats Indian digit grouping and drops the sign", () => {
  assert.equal(L.fm(999999999), "₹99,99,99,999");
  assert.equal(L.fm(-1500.5), "₹1,500.5");
});
test("esc neutralises HTML", () => {
  assert.equal(L.esc('<img src=x onerror="a()">'), "&lt;img src=x onerror=&quot;a()&quot;&gt;");
  assert.equal(L.esc("it's & ok"), "it&#39;s &amp; ok");
});
test("bal sums gave (+) and got (-) without float drift", () => {
  assert.equal(L.bal(person([{ a: 900 }, { a: -899.98 }])), 0.02);
  assert.equal(L.bal(person([{ a: 0.1 }, { a: 0.2 }])), 0.3);
  assert.equal(L.bal(person([{ a: -900 }])), -900);
});
test("od: overdue after the pay-by date", () => {
  const t = L.today();
  assert.equal(L.od(person([{ a: 500, u: L.addDays(t, -1) }])), 1);
  assert.equal(L.od(person([{ a: 500, u: L.addDays(t, 3) }])), 0);
});
test("od: no pay-by date uses a 7 day grace period", () => {
  const t = L.today();
  assert.equal(L.od(person([{ a: 500, d: L.addDays(t, -10) }])), 3);
  assert.equal(L.od(person([{ a: 500, d: L.addDays(t, -7) }])), 0);
});
test("od: settled or owing-you-nothing is never overdue", () => {
  const t = L.today();
  assert.equal(L.od(person([{ a: 500, u: L.addDays(t, -9) }, { a: -500 }])), 0);
  assert.equal(L.od(person([{ a: -500 }])), 0);
});
test("normPhone / validPhone", () => {
  assert.equal(L.normPhone("98765 43210"), "919876543210");
  assert.equal(L.normPhone("09876543210"), "919876543210");
  assert.equal(L.normPhone("+91 98765-43210"), "919876543210");
  assert.equal(L.validPhone("123"), false);
  assert.equal(L.validPhone("9876543210"), true);
});
test("splitBill rounds up so the group never falls short", () => {
  assert.deepEqual(L.splitBill(1000, 3), { each: 333.33, up: 334, total: 1002, rounded: true });
  assert.equal(L.splitBill(900, 3).rounded, false);
  assert.equal(L.splitBill(10, 1).each, 10);
});
test("sanitize rejects garbage", () => {
  for (const v of ["garbage", "", "null", "[]", '{"people":1,"exp":[]}', 42, null]) assert.equal(L.sanitize(v), null);
});
test("sanitize cleans a hostile backup", () => {
  const bad = JSON.stringify({
    people: [{ n: "x".repeat(100), ph: "98a76b", tx: [{ a: "5", o: "ok", d: "bad-date", u: "nope" }, { a: 1e15 }, null] }, { n: 5, tx: [] }],
    exp: [{ a: 10, c: 99, o: "y".repeat(200), d: "2026-01-02" }, { a: "NaN" }],
  });
  const r = L.sanitize(bad);
  assert.equal(r.people.length, 1);
  assert.equal(r.people[0].n.length, 40);
  assert.equal(r.people[0].ph, "9876");
  assert.equal(r.people[0].tx.length, 1);
  assert.match(r.people[0].tx[0].d, /^\d{4}-\d\d-\d\d$/);
  assert.equal(r.people[0].tx[0].u, "");
  assert.equal(r.exp.length, 1);
  assert.equal(r.exp[0].c, 5);
  assert.equal(r.exp[0].o.length, 60);
});
test("sanitize round-trips valid data", () => {
  const data = { people: [{ id: "a", n: "Gauri", ph: "919876543210", tx: [{ id: "b", a: 500, o: "tiffin", d: "2026-12-01", u: "2026-12-08" }] }], exp: [{ id: "c", a: 120.5, c: 1, o: "bus", d: "2026-12-02" }] };
  assert.deepEqual(L.sanitize(JSON.stringify(data)), data);
});
