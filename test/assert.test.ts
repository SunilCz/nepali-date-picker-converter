/**
 * Assertion-based tests (exit code 1 on failure).
 * Run on their own:  npx ts-node test/assert.test.ts
 * Run across time zones:  npm run test:tz
 */
import assert from "node:assert/strict";
import { adToBs, bsToAd, formatAd, formatBs } from "../src/core/converter";
import { NepaliDate } from "../src/core/NepaliDate";
import { NP_MONTHS_DATA, NP_INITIAL_YEAR } from "../src/core/metadata";
import { getSafeBSDateString } from "../src/utils/formatter";

const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : null);
let passed = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
  } catch (e: any) {
    console.error(`FAIL [TZ=${process.env.TZ || "system"}] ${name}\n  ${e.message}`);
    process.exitCode = 1;
  }
}

// ── Calendar table ────────────────────────────────────────────
test("every year has 365 or 366 days, months 29-32", () => {
  NP_MONTHS_DATA.forEach(([months, total], i) => {
    const sum = months.reduce((a, b) => a + b, 0);
    assert.equal(months.length, 12, `year ${NP_INITIAL_YEAR + i}`);
    assert.ok(sum === 365 || sum === 366, `year ${NP_INITIAL_YEAR + i} has ${sum} days`);
    assert.equal(sum, total, `year ${NP_INITIAL_YEAR + i} total column`);
    months.forEach((m) => assert.ok(m >= 29 && m <= 32));
  });
});

// ── Known anchors (Nepali Patro / Hamro Patro agree) ──────────
test("known BS -> AD anchors", () => {
  assert.equal(iso(bsToAd(1970, 1, 1)), "1913-04-13");
  assert.equal(iso(bsToAd(1990, 1, 1)), "1933-04-13");
  assert.equal(iso(bsToAd(1990, 10, 2)), "1934-01-15"); // Nepal-Bihar earthquake
  assert.equal(iso(bsToAd(2000, 1, 1)), "1943-04-14");
  assert.equal(iso(bsToAd(2083, 8, 25)), "2026-12-11");
  assert.equal(iso(bsToAd(2084, 1, 1)), "2027-04-14");
  assert.equal(iso(bsToAd(2099, 12, 30)), "2043-04-13");
});

test("weekday of a BS date (UTC)", () => {
  assert.equal(bsToAd(2083, 8, 25)!.getUTCDay(), 5); // Friday, 2026-12-11
  assert.equal(bsToAd(1970, 1, 1)!.getUTCDay(), 0); // Sunday, 1913-04-13
});

// ── Time-zone safety (the reason this runs per TZ) ────────────
test("adToBs on a date string is the same in every TZ", () => {
  assert.equal(adToBs("2026-12-11"), "2083-08-25");
  assert.equal(adToBs("1933-04-13"), "1990-01-01");
});

test("adToBs on a local Date is the same in every TZ", () => {
  assert.deepEqual(adToBs(new Date(2026, 11, 11)), { year: 2083, month: 8, day: 25 });
  assert.deepEqual(adToBs(new Date(2026, 11, 11, 23, 59, 59)), { year: 2083, month: 8, day: 25 });
});

test("round trip BS -> AD -> BS for every day 1970-2099", () => {
  for (let y = NP_INITIAL_YEAR; y < NP_INITIAL_YEAR + NP_MONTHS_DATA.length; y++) {
    NP_MONTHS_DATA[y - NP_INITIAL_YEAR][0].forEach((len, mi) => {
      for (let d = 1; d <= len; d++) {
        const back = adToBs(bsToAd(y, mi + 1, d)!);
        assert.deepEqual(back, { year: y, month: mi + 1, day: d }, `${y}-${mi + 1}-${d}`);
      }
    });
  }
});

test("string round trip and formatAd", () => {
  assert.equal(bsToAd("2083-08-25"), "2026-12-11");
  assert.equal(adToBs(bsToAd("2080-05-03")), "2080-05-03");
  assert.equal(formatAd(bsToAd(2083, 8, 25)!, "DD/MM/YYYY"), "11/12/2026");
});

// ── Range edges ───────────────────────────────────────────────
test("dates outside 1970-2099 BS return null / empty string", () => {
  assert.equal(adToBs(new Date(Date.UTC(1913, 3, 12))), null);
  assert.equal(adToBs(new Date(Date.UTC(2043, 3, 14))), null);
  assert.equal(adToBs("1900-01-01"), "");
  assert.equal(bsToAd(1969, 12, 30), null);
  assert.equal(bsToAd(2100, 1, 1), null);
  assert.equal(adToBs(new Date("nope")), null);
});

// ── Input validation (bsToAd) ─────────────────────────────────
test("bsToAd rejects days/months that do not exist", () => {
  const bad: Array<[number, number, number]> = [
    [2080, 1, 0], [2080, 1, 32], [2080, 1, 40], [2080, 1, -5], // Baisakh 2080 has 31 days
    [2080, 0, 1], [2080, 13, 1], [2080, 1.5, 1], [2080, 1, 1.5],
    [2080, 1, NaN], [NaN, 1, 1], [2080, 1, Infinity],
  ];
  for (const [y, m, d] of bad) assert.equal(bsToAd(y, m, d), null, `${y}-${m}-${d}`);
  for (const str of ["2080-01-32", "2080-13-01", "2080-1", "garbage", "", "2080-01-xx"]) {
    assert.equal(bsToAd(str), "", str);
  }
});

test("bsToAd accepts the real last day of every month", () => {
  assert.equal(iso(bsToAd(2080, 1, 31)), "2023-05-14");
  assert.notEqual(bsToAd(2080, 1, NP_MONTHS_DATA[2080 - NP_INITIAL_YEAR][0][0]), null);
});

test("formatBs does not re-scan substituted text", () => {
  assert.equal(formatBs({ year: 2080, month: 5, day: 3 }, "DD/MM/YYYY"), "03/05/2080");
});

// ── getSafeBSDateString (value / min / max normaliser) ────────
test("getSafeBSDateString accepts every supported shape", () => {
  const want = "2080-05-03";
  assert.equal(getSafeBSDateString("2080-05-03"), want);
  assert.equal(getSafeBSDateString("2080-5-3"), want); // unpadded
  assert.equal(getSafeBSDateString("2080/5/3"), want);
  assert.equal(getSafeBSDateString({ year: 2080, month: 5, day: 3 }), want);
  assert.equal(getSafeBSDateString(new NepaliDate("2080-05-03")), want);
  assert.equal(getSafeBSDateString(bsToAd(2080, 5, 3)), want); // AD Date (UTC midnight)
  assert.equal(getSafeBSDateString(new Date(2023, 7, 20)), want); // local AD Date
});

test("getSafeBSDateString rejects bad input", () => {
  for (const v of ["2080-13-01", "2080-01-40", "2100-01-01", "1969-12-30", "abc", "", null, undefined, 5, {}, new Date("x"), new Date(1900, 0, 1)]) {
    assert.equal(getSafeBSDateString(v as any), null, String(v));
  }
});

// ── NepaliDate ────────────────────────────────────────────────
test("NepaliDate basics", () => {
  const nd = new NepaliDate("2083-08-25");
  assert.equal(nd.bs, "2083-08-25");
  assert.equal(nd.getDay(), 5);
  assert.equal(iso(nd.toAD()), "2026-12-11");
  assert.equal(new NepaliDate({ year: 1990, month: 10, day: 2 }).format("DD-MM-YYYY"), "02-10-1990");
});

test("NepaliDate throws on invalid input instead of silently using today", () => {
  for (const v of ["garbage", "2080-13-01", "2081-01-32", "2080-01", "", "2100-01-01", { year: 2080, month: 1, day: 40 }, new Date("x"), new Date(1900, 0, 1)]) {
    assert.throws(() => new NepaliDate(v as any), RangeError, String(JSON.stringify(v)));
  }
});

test("NepaliDate with no argument is today", () => {
  const today = adToBs(new Date())!;
  assert.deepEqual(new NepaliDate().toBS(), today);
  assert.deepEqual(NepaliDate.today().toBS(), today);
});

console.log(`TZ=${(process.env.TZ || "system").padEnd(20)} ${passed} tests passed${process.exitCode ? "  (WITH FAILURES)" : ""}`);
