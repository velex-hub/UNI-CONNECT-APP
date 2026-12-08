const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// admin/ is the web dashboard (a separate Next.js app). Keep Metro from
// crawling or bundling it: it has its own node_modules and its own React.
const adminDir = path.join(__dirname, "admin");
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const adminPattern = new RegExp(`^${escapeRegExp(adminDir)}([\\\\/].*)?$`);

const existing = config.resolver.blockList;
config.resolver.blockList = [
  ...(Array.isArray(existing) ? existing : existing ? [existing] : []),
  adminPattern,
];

module.exports = config;
