/**
 * Server-side / packaging checks against the BUILT package (run `npm run build` first).
 * Uses the package's own name, so it exercises the real "exports" map.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const dist = (f) => path.join(__dirname, "..", "dist", f);
let passed = 0;
const ok = (name) => { passed++; console.log("  ok  " + name); };

(async () => {
  // 1. the core entry must not pull in React (Next.js Server Components, edge, workers)
  const coreCjs = fs.readFileSync(dist("core.cjs"), "utf8");
  const coreMjs = fs.readFileSync(dist("core.mjs"), "utf8");
  assert.ok(!/require\(['"]react/.test(coreCjs) && !/from ['"]react/.test(coreMjs), "core must not import react");
  ok("core.cjs / core.mjs do not import react");

  // 2. no top-level DOM access: importing in Node (no window/document) must not throw
  assert.equal(typeof window, "undefined");
  assert.equal(typeof document, "undefined");
  const core = require("nepali-date-picker-converter/core");
  assert.equal(core.adToBs("2026-12-11"), "2083-08-25");
  assert.equal(typeof core.NepaliDate, "function");
  ok('require("nepali-date-picker-converter/core") works in plain Node');

  const main = require("nepali-date-picker-converter");
  assert.equal(typeof main.NepaliDatePicker, "function");
  assert.equal(main.adToBs("2026-12-11"), "2083-08-25");
  ok('require("nepali-date-picker-converter") works (CommonJS main)');

  const esm = await import("nepali-date-picker-converter");
  assert.equal(typeof esm.NepaliDatePicker, "function");
  assert.equal(esm.adToBs("2026-12-11"), "2083-08-25");
  const esmCore = await import("nepali-date-picker-converter/core");
  assert.equal(esmCore.adToBs("2026-12-11"), "2083-08-25");
  ok("ESM import of both entries works");

  // 3. server rendering: nothing thrown, empty markup (picker renders after mount => no hydration mismatch)
  const React = require("react");
  const { renderToString } = require("react-dom/server");
  const html = renderToString(React.createElement(main.NepaliDatePicker, { value: "2083-08-25", min: "2080-01-01", max: "2090-01-01" }));
  assert.equal(html, "");
  ok("renderToString(<NepaliDatePicker/>) renders without touching the DOM");

  // 4. mount helper is browser-only and must fail soft on the server
  const origErr = console.error; console.error = () => {};
  assert.equal(main.mountNepaliDatePicker("#x"), null);
  console.error = origErr;
  ok("mountNepaliDatePicker returns null (no throw) on the server");

  console.log(`\nSSR/packaging checks: ${passed} passed`);
})().catch((e) => { console.error("FAIL:", e.message); process.exit(1); });
