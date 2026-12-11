// Runs test/assert.test.ts under several time zones (east, west and on UTC).
const { spawnSync } = require("child_process");
const path = require("path");

const zones = [
  "Asia/Kathmandu",
  "UTC",
  "America/New_York",
  "America/Los_Angeles",
  "Pacific/Auckland",
  "Asia/Tokyo",
];
const tsNode = require.resolve("ts-node/dist/bin.js");
const file = path.join(__dirname, "assert.test.ts");

let failed = false;
for (const tz of zones) {
  const r = spawnSync(process.execPath, [tsNode, file], {
    env: { ...process.env, TZ: tz },
    stdio: "inherit",
  });
  if (r.status !== 0) failed = true;
}
process.exit(failed ? 1 : 0);
