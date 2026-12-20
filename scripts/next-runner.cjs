// Runs the Next.js CLI with the exFAT readlink patch applied in this process
// and in all child processes (workers) via NODE_OPTIONS.
const path = require("path");
const { spawn } = require("child_process");

const patch = path.join(__dirname, "readlink-patch.cjs");
require(patch);

const current = process.env.NODE_OPTIONS || "";
if (!current.includes(patch)) {
  const quoted = patch.includes(" ") ? `"${patch}"` : patch;
  process.env.NODE_OPTIONS = `${current} --require ${quoted}`.trim();
}

const nextBin = require.resolve("next/dist/bin/next");
const child = spawn(process.execPath, [nextBin, ...process.argv.slice(2)], {
  stdio: "inherit",
  env: process.env,
});
child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 1);
});
