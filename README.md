# Nepali Date Picker & Converter

A comprehensive library for converting between Nepali (Bikram Sambat) and English (Gregorian) calendars, with a beautiful React date picker component. Works seamlessly with **React**, **Angular**, **PHP**, **Laravel**, and **vanilla JavaScript/TypeScript**.

[![npm version](https://img.shields.io/npm/v/nepali-date-picker-converter.svg)](https://www.npmjs.com/package/nepali-date-picker-converter)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**[🚀 Live Demo](https://sunilcz.github.io/nepali-date-picker-converter-example/)** | [Documentation](#-quick-start) | [NPM Package](https://www.npmjs.com/package/nepali-date-picker-converter)

## ✨ Features

- 🔄 **Bidirectional Conversion** - Convert between Nepali (BS) and English (AD) dates
- 📅 **Beautiful Date Picker** - Interactive React component with calendar UI
- 🎯 **Type-Safe** - Full TypeScript support
- 📦 **Lightweight** - Framework-agnostic core library
- 🌐 **Multi-Framework** - Works with React, Angular, PHP, Laravel, and vanilla JS
- 🎨 **Customizable** - Theme support and styling options
- 🇳🇵 **Nepali Support** - Nepali numerals and language support
- 📊 **Accurate** - Supports dates from 1970 BS to 2099 BS (1913 AD to 2043 AD)

## 📦 Installation

### Option 1: npm (Recommended for React/Angular projects)

```bash
npm install nepali-date-picker-converter
```

For React component, also install React (if not already installed):

```bash
npm install react react-dom
```

**Requirements**

- The core converter (`adToBs`, `bsToAd`, `NepaliDate`, formatters) has **no dependencies**.
- The React date picker and `mountNepaliDatePicker` need **React 18 or newer** (`react` and `react-dom` `>=18`).
- Works in Node (CommonJS and ESM), browsers, and server-rendered frameworks such as Next.js (see [Server-side rendering](#️-server-side-rendering--nextjs)).

**Pre-release:** the `beta` tag carries the newest, not yet stable, build:

```bash
npm install nepali-date-picker-converter@beta
```

### Option 2: CDN (Recommended for PHP/Vanilla JS)

You can use the library directly in your HTML files.

#### Core Logic Only (**React-Free**, 16KB)

```html
<script src="https://unpkg.com/nepali-date-picker-converter@0.1.35-beta.1/dist/bundle.umd.js"></script>
```

#### Full UI Component (Requires React)

```html
<!-- Dependencies -->
<script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
<script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>

<!-- Library & Styles -->
<script src="https://unpkg.com/nepali-date-picker-converter@0.1.35-beta.1/dist/bundle.react.umd.js"></script>
<link
  rel="stylesheet"
  href="https://unpkg.com/nepali-date-picker-converter@0.1.35-beta.1/dist/bundle.react.umd.css"
/>
```

## 🚀 Quick Start

### JavaScript/TypeScript (Core Library)

```typescript
import { adToBs, bsToAd, NepaliDate } from "nepali-date-picker-converter";

// Convert English date to Nepali
const nepaliDate = adToBs(new Date(2024, 0, 15));
console.log(nepaliDate);
// { year: 2080, month: 10, day: 2 }

// Convert Nepali date to English
const englishDate = bsToAd(2080, 10, 15);
console.log(englishDate);
// Date object: 2024-01-29
```

Invalid input never silently rolls over into another month:

```typescript
bsToAd(2080, 1, 40); // null  (Baisakh 2080 has 31 days)
bsToAd("2080-13-01"); // ""    (string input returns "" instead of null)
adToBs(new Date(1900, 0, 1)); // null  (outside 1970-2099 BS)

new NepaliDate("2080-13-01"); // throws RangeError
new NepaliDate(); // today
```

### Vanilla JS / PHP / Laravel (No React knowledge needed)

Use the `mountNepaliDatePicker` helper to embed the UI component without writing React code. It runs in the browser only and needs React 18+ (the CDN example below includes the React 18 scripts it needs).

```html
<div id="datepicker"></div>

<script>
  const { mountNepaliDatePicker } = window.NepaliDatePickerConverter;

  mountNepaliDatePicker("#datepicker", {
    onChange: (result) => {
      console.log("Selected Object:", result);
      // result.bsDate => { year, month, day }
    },
    theme: { primary: "#2563eb" },
  });
</script>
```

### React Component

```tsx
import React, { useState } from "react";
import { NepaliDatePicker, NepaliDate } from "nepali-date-picker-converter";
import "nepali-date-picker-converter/dist/bundle.react.umd.css";

function App() {
  const [date, setDate] = useState<NepaliDate | null>(null);

  const handleDateChange = (val: NepaliDate | null) => {
    if (!val) return;

    // val is a complex object with methods
    // NOTE: val.format("YYYY-MM-DD") always returns ASCII digits (e.g. "2082-10-15")
    // for compatibility with APIs and databases.
    console.log("BS Date:", val.format("YYYY-MM-DD"));
    console.log("AD Date:", val.toAD());

    setDate(val);
  };

  return (
    <NepaliDatePicker
      value={date}
      placeholder="Select Event Date"
      inputClassName="form-control"
      max={new NepaliDate()} // Max date is today
      onChange={handleDateChange}
      theme={{ primary: "#2563eb" }}
    />
  );
}
```

### Angular

```typescript
import { Component, AfterViewInit, ElementRef, ViewChild } from "@angular/core";

@Component({
  selector: "app-root",
  template: "<div #picker></div>",
})
export class AppComponent implements AfterViewInit {
  @ViewChild("picker") picker!: ElementRef;

  ngAfterViewInit() {
    // Via CDN or window object
    const { mountNepaliDatePicker } = (window as any).NepaliDatePickerConverter;
    mountNepaliDatePicker(this.picker.nativeElement, {
      onChange: (date: any) => console.log(date),
    });
  }
}
```

## 📚 API Reference

### Core Functions

Supported range: **1970-01-01 BS to 2099-12-30 BS** (1913-04-13 AD to 2043-04-13 AD).

#### `adToBs(adDate: Date | string)`

Converts English (Gregorian) to Nepali (Bikram Sambat).

- `Date` in → `BSDate` (`{ year, month, day }`) out, or `null` if invalid or out of range.
- `string` in (e.g. `"2026-12-11"`) → `"YYYY-MM-DD"` BS string out, or `""` if invalid or out of range.

#### `bsToAd(year, month, day)` / `bsToAd("YYYY-MM-DD")` / `bsToAd(nepaliDate)`

Converts Nepali (Bikram Sambat) to English (Gregorian).

- Numbers or a `NepaliDate` in → `Date` (UTC midnight) out, or `null`.
- A string in (`-` or `/` separated) → `"YYYY-MM-DD"` AD string out, or `""`.
- Returns `null` / `""` when the day does not exist: day `0`, a day beyond that month's length, month outside 1–12, fractions, `NaN`, or a year outside 1970–2099.

#### `new NepaliDate(date?)`

Accepts a BS string (`"2083-08-25"`, `"2083/8/25"`), a `{ year, month, day }` object, an AD `Date`, or nothing (today). Throws a `RangeError` if the date is invalid or outside 1970–2099 BS; it never silently falls back to today.

#### Time zones

`bsToAd()` returns a `Date` at **UTC midnight**, and `adToBs()` reads such a date by its UTC calendar day, so results are the same in every time zone. Read the weekday of a returned `Date` with `getUTCDay()` (not `getDay()`). A `Date` at any other time (for example `new Date()` or `new Date(2026, 11, 11)`) is read in the local time zone.

#### `mountNepaliDatePicker(element: string | HTMLElement, props: Props)`

Mounts the UI component into a DOM element. Ideal for non-React environments.

**Example:**

```javascript
mountNepaliDatePicker("#root", {
  onChange: (res) => console.log(res),
  theme: { radius: "8px" },
});
```

#### `picker.setValue(bsDateString: string)`

Updates the picker selection programmatically. Useful for two-way synchronization with other inputs.

**Example:**

```javascript
const picker = mountNepaliDatePicker("#picker");
picker.setValue("2081-10-15");
```

### React Component Props

```typescript
interface NepaliDatePickerProps {
  /**
   * Callback when date is selected. Returns complex NepaliDate object.
   * Both value.bs and value.format("YYYY-MM-DD") are guaranteed to be ASCII strings.
   */
  onChange?: (
    value: NepaliDate | null,
    result: DatePickerResult | null,
  ) => void;
  /** Custom theme configuration */
  theme?: Theme;
  /** BS date: "YYYY-MM-DD" (unpadded is fine), NepaliDate, { year, month, day } or an AD Date */
  value?: string | NepaliDate | BSDate | Date;
  /** Max selectable date (same formats as value). Invalid or out-of-range values are ignored */
  max?: string | NepaliDate | BSDate | Date;
  /** Min selectable date (same formats as value). Invalid or out-of-range values are ignored */
  min?: string | NepaliDate | BSDate | Date;
  /** Custom placeholder for input */
  placeholder?: string;
  /** Custom CSS class for the input field */
  inputClassName?: string;
  /** UI language: "en" | "np" */
  language?: "en" | "np";
  /** Show the language switcher toggle */
  showLanguageSwitcher?: boolean;
}
```

### ♿ Keyboard & Accessibility

| Key                      | Action                                                         |
| :----------------------- | :------------------------------------------------------------- |
| `Enter` / `Space` / `↓`  | Open the calendar (when the input is focused)                  |
| `Tab`                    | Move between the month, year and day grid                      |
| `←` `→` / `↑` `↓`        | Previous / next day, previous / next week                      |
| `Enter` / `Space`        | Select the focused day, or open and pick a month / year        |
| `Esc`                    | Close the calendar and return focus to the input               |

The popover is exposed as a `dialog` with a labelled `grid`, and the month and year lists as `listbox`es. Disabled days (outside `min`/`max`) cannot be selected by keyboard or mouse.

### 🖥️ Server-side rendering / Next.js

- **Plain conversions on the server** (Server Components, API routes, edge/workers): import from the React-free entry so no React code is loaded.

  ```ts
  import { adToBs, bsToAd, NepaliDate } from "nepali-date-picker-converter/core";
  ```

- **The picker** is a client component. In the Next.js App Router, put `"use client"` at the top of the file that renders it, and import the stylesheet once (for example in `app/layout.tsx`):

  ```tsx
  "use client";
  import { NepaliDatePicker } from "nepali-date-picker-converter";
  ```

  ```tsx
  import "nepali-date-picker-converter/dist/bundle.react.umd.css";
  ```

- The picker renders nothing on the server and appears after mount, so it never causes a hydration mismatch.
- Tested with Next.js 13.5, 14, 15 and 16 (React 18.2 – 19).

### ⬆️ Upgrading to 0.1.35

- **Calendar data corrected for 1970–2099 BS** (verified against Nepali Patro). Version 0.1.34 had wrong month lengths for BS 1970–1999 and parts of 2084–2099, so dates in those years shift. 2000–2083 are unchanged.
- **`bsToAd` is stricter:** a day or month that does not exist returns `null` / `""` instead of rolling into the next month.
- **`new NepaliDate(invalid)` now throws** a `RangeError` instead of returning today's date. Wrap user input in `try`/`catch`, or validate with `bsToAd(...) !== null`.
- **React 18+ required** for the picker and `mountNepaliDatePicker` (it uses `react-dom/client`, which also fixes React 19).
- **CommonJS works:** `require("nepali-date-picker-converter")` previously failed because the entry file was missing.
- **Time zones:** `adToBs("2026-12-11")` and the picker's weekday grid were one day off in time zones west of UTC (the Americas); fixed.
- **New:** `nepali-date-picker-converter/core` entry, `min`/`max`/`value` accept `Date` and `{ year, month, day }`, keyboard and screen-reader support.

### ⚡ Reactivity & Auto-Sync (New)

The `NepaliDatePicker` is now reactive to its `value` prop. You can easily sync it with a standard English (AD) calendar:

```tsx
const [bsValue, setBsValue] = useState("2082-01-01");

const handleADChange = (e) => {
  const adDate = new Date(e.target.value);
  const bs = adToBs(adDate);
  setBsValue(
    `${bs.year}-${String(bs.month).padStart(2, "0")}-${String(bs.day).padStart(2, "0")}`,
  );
};

return (
  <>
    <input type="date" onChange={handleADChange} />
    <NepaliDatePicker value={bsValue} />
  </>
);
```

### 🌐 Multi-Language Support (New)

The picker now supports an interactive language switcher and global language defaults.

```tsx
// Using props in React
<NepaliDatePicker
  language="np" // Start entirely in Nepali
  showLanguageSwitcher={true} // Show the "ने / EN" toggle button
/>
```

```javascript
// Using mount helper
mountNepaliDatePicker("#root", {
  language: "en",
  showLanguageSwitcher: true,
});
```

## 🌐 Framework-Specific Guides

- **React**: [Reference above](#react-component) or use npm.
- **Angular**: See [angular/README.md](angular/README.md).
- **PHP/Laravel**: See [php/README.md](php/README.md).
- **Vanilla JS**: See [Vanilla JS example](#vanilla-js--php--laravel-no-react-knowledge-needed).

### Vanilla JavaScript (ES Modules)

```html
<script type="module">
  import {
    adToBs,
    bsToAd,
  } from "https://unpkg.com/nepali-date-picker-converter@0.1.35-beta.1/dist/index.mjs";
  const bsDate = adToBs(new Date());
  console.log(bsDate);
</script>
```

## 🔧 Development

```bash
# Install dependencies
npm install

# Build the library
npm run build

# Run tests (converter tests in 6 time zones, plus SSR/packaging checks on the built bundle)
npm test

# PHP converter tests (requires php)
npm run test:php

# Development mode
npm run dev
```

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📮 Support

For issues and questions, please open an issue on GitHub.

## 🎯 Roadmap

- [ ] More date formatting options
- [ ] Additional language support
- [ ] Date range picker
- [ ] Time picker support
- [ ] More framework integrations

---

Made with ❤️ for the Nepali developer community
