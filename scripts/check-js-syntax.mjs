import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import path from "node:path";

const root = process.cwd();

function listJsFiles(dirRelative) {
  const dirAbs = path.join(root, dirRelative);
  return readdirSync(dirAbs, { withFileTypes: true })
    .filter((ent) => ent.isFile() && ent.name.endsWith(".js"))
    .map((ent) => path.join(dirRelative, ent.name));
}

const files = [
  "app.js",
  "db.js",
  ...listJsFiles("middleware"),
  ...listJsFiles("routes"),
];

for (const file of files) {
  execFileSync(process.execPath, ["--check", file], { stdio: "inherit" });
}

console.log(`Syntax OK (${files.length} files).`);
