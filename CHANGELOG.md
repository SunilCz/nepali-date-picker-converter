# Changelog

## 0.2.0

First stable release of the changes previewed in `0.1.35-beta.0` and `0.1.35-beta.1`. This is a new minor version because it contains breaking changes (see "Changed"), so `^0.1.x` ranges do not pick it up automatically. Upgrade from `0.1.34` on purpose.

### Fixed
- Calendar data for 1970–2099 BS now matches Nepali Patro. 0.1.34 had wrong month lengths for BS 1970–1999 and parts of 2084–2099.
- `require("nepali-date-picker-converter")` failed with `MODULE_NOT_FOUND`; a CommonJS build now exists at `dist/index.js`.
- Time zones west of UTC: `adToBs("YYYY-MM-DD")` returned the previous day, round trips failed, and the picker's weekday grid was shifted by one day.
- `mountNepaliDatePicker` failed on React 19 (it now uses `react-dom/client`) and no longer throws when called on the server.
- Angular service: wrong import path, and return types that did not allow `null`.
- PHP `adToBs` silently returned wrong dates before 1913-04-13 and changed the caller's `DateTime`.
- Picker `min`/`max` crashed or compared wrongly for `Date`, `{ year, month, day }` and unpadded strings.

### Changed (may affect callers)
- `bsToAd` returns `null` / `""` (PHP: throws) for days or months that do not exist, instead of rolling into another month.
- `new NepaliDate(invalid)` throws a `RangeError` instead of silently returning today.
- Peer dependencies are now `react` / `react-dom` `>=18`.
- `tsc` no longer emits JavaScript or compiled tests into `dist/`; only type declarations.

### Added
- `nepali-date-picker-converter/core`: a React-free entry for Server Components, edge and workers.
- `min`, `max` and `value` accept `Date` and `{ year, month, day }`.
- Keyboard navigation and ARIA roles in the date picker.
- Assertion tests run in 6 time zones, SSR/packaging checks, and PHP tests (`npm test`, `npm run test:php`).
