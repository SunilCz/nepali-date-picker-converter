import { adToBs, bsToAd } from "../core/converter";

const nepaliNumerals: string[] = [
  "०",
  "१",
  "२",
  "३",
  "४",
  "५",
  "६",
  "७",
  "८",
  "९",
];

/**
 * Normalizes any BS/AD date input into a valid ASCII "YYYY-MM-DD" BS string.
 * Accepts: "YYYY-MM-DD" / "YYYY/MM/DD" (month and day may be unpadded), an AD `Date`,
 * a `{ year, month, day }` object, a `NepaliDate`, or an object with a `.bs` string.
 * Returns null when empty, malformed, not a real BS day, or outside 1970-2099 BS.
 */
export function getSafeBSDateString(val: any): string | null {
  if (!val) return null;

  const build = (y: number, m: number, d: number): string | null =>
    bsToAd(y, m, d)
      ? `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`
      : null;

  if (val instanceof Date) {
    const bs = adToBs(val);
    return bs ? build(bs.year, bs.month, bs.day) : null;
  }

  if (typeof val === "string") {
    const match = val.trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    return match ? build(+match[1], +match[2], +match[3]) : null;
  }

  if (typeof val.bs === "string") return getSafeBSDateString(val.bs);
  if (typeof val.format === "function") return getSafeBSDateString(val.format("YYYY-MM-DD"));
  if (typeof val.year === "number") return build(val.year, val.month, val.day);

  return null;
}

/**
 * Converts English digits (0-9) in a string to Nepali numerals (०-९)
 */
export function toNepaliNumeral(str: string | number): string {
  return String(str).replace(/\d/g, (d) => nepaliNumerals[parseInt(d)]);
}

/**
 * Converts Nepali numerals (०-९) in a string to English digits (0-9)
 */
export function toEnglishNumeral(str: string): string {
  return String(str).replace(/[०-९]/g, (d) => {
    const index = nepaliNumerals.indexOf(d);
    // If for some reason the character isn't found, return it as is,
    // otherwise return the string version of its index
    return index !== -1 ? index.toString() : d;
  });
}
