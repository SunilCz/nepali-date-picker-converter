import { adToBs, bsToAd, formatBs } from "./converter";
import { BSDate, DateFormat, DisplayType } from "./types";
import { toNepaliNumeral } from "../utils/formatter";

export class NepaliDate {
  public bs: string;
  public ad: Date | null;
  public nepali: string;
  public bsDate: BSDate;

  /**
   * @param date BS string ("YYYY-MM-DD" or "YYYY/MM/DD"), BSDate object or AD Date.
   *             Omit (or pass null/undefined) for today.
   * @throws RangeError when the date is invalid or outside 1970-2099 BS
   */
  constructor(date?: Date | BSDate | string | null) {
    let bs: BSDate | null;
    if (date === undefined || date === null) {
      bs = adToBs(new Date());
    } else if (date instanceof Date) {
      bs = adToBs(date);
    } else {
      const [year, month, day] =
        typeof date === "string"
          ? date.split(/[-/]/).map(Number)
          : [date.year, date.month, date.day];
      bs = bsToAd(year, month, day) ? { year, month, day } : null;
    }
    if (!bs) {
      throw new RangeError(`NepaliDate: invalid or out-of-range date: ${String(date)}`);
    }

    this.bsDate = bs;
    this.ad = bsToAd(bs.year, bs.month, bs.day);
    this.bs = `${bs.year}-${String(bs.month).padStart(2, "0")}-${String(bs.day).padStart(2, "0")}`;
    this.nepali = toNepaliNumeral(this.bs);
  }

  toString(): string {
    return this.format("YYYY-MM-DD");
  }

  static parse(dateStr: string): NepaliDate {
    return new NepaliDate(dateStr);
  }

  static today(): NepaliDate {
    return new NepaliDate(new Date());
  }

  getYear(): number {
    return this.bsDate.year;
  }

  getMonth(): number {
    return this.bsDate.month;
  }

  getDate(): number {
    return this.bsDate.day;
  }

  getDay(): number {
    const ad = bsToAd(this.bsDate.year, this.bsDate.month, this.bsDate.day);
    return ad ? ad.getUTCDay() : 0;
  }

  toAD(): Date | null {
    return bsToAd(this.bsDate.year, this.bsDate.month, this.bsDate.day);
  }

  toBS(): BSDate {
    return { ...this.bsDate };
  }

  format(
    format: DateFormat = "YYYY-MM-DD",
    displayMonth: DisplayType = "numeric",
    displayDay: DisplayType = "numeric"
  ): string {
    return formatBs(this.bsDate, format, displayMonth, displayDay);
  }
}
