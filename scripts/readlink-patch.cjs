// Workaround for exFAT drives on Windows: Node's fs.readlink returns EISDIR
// for regular files instead of EINVAL, which breaks Next.js module resolution
// and build tracing. Map EISDIR to EINVAL so callers treat it as "not a link".
const fs = require("fs");

function toInvalid(err) {
  if (err && err.code === "EISDIR") {
    const e = new Error("EINVAL: invalid argument, readlink");
    e.code = "EINVAL";
    e.errno = -4071;
    e.syscall = "readlink";
    e.path = err.path;
    return e;
  }
  return err;
}

const origSync = fs.readlinkSync;
fs.readlinkSync = function (path, ...args) {
  try {
    return origSync.call(fs, path, ...args);
  } catch (err) {
    throw toInvalid(err);
  }
};

const origCb = fs.readlink;
fs.readlink = function (path, ...args) {
  const cb = args[args.length - 1];
  if (typeof cb !== "function") return origCb.call(fs, path, ...args);
  const opts = args.slice(0, -1);
  return origCb.call(fs, path, ...opts, (err, ...rest) => cb(toInvalid(err), ...rest));
};

const origP = fs.promises.readlink;
fs.promises.readlink = async function (path, ...args) {
  try {
    return await origP.call(fs.promises, path, ...args);
  } catch (err) {
    throw toInvalid(err);
  }
};
