import fs from "node:fs";

const [configPath] = process.argv.slice(2);
if (!configPath) throw new Error("Usage: node select.mjs <shots.json>");

const { shots } = JSON.parse(fs.readFileSync(configPath, "utf8"));
const files = fs.readFileSync(0, "utf8").split("\n").filter(Boolean);
const selected = new Set();

function matches(pattern, file) {
  const escaped = pattern.split("**").map((part) => part.split("*")
    .map((value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("[^/]*"))
    .join(".*");
  return new RegExp(`^${escaped}$`).test(file);
}

for (const file of files) {
  const hits = shots.flatMap((shot) => (shot.paths ?? [])
    .filter((pattern) => matches(pattern, file))
    .map((pattern) => ({ shot, pattern })));
  if (!hits.length) continue;
  const specificity = Math.max(...hits.map(({ pattern }) => pattern.replaceAll("*", "").length));
  for (const { shot, pattern } of hits) {
    if (pattern.replaceAll("*", "").length === specificity) shot.screenshots.forEach((name) => selected.add(name));
  }
}

process.stdout.write([...selected].join(","));
