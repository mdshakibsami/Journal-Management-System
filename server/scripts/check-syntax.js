import { readdirSync, statSync } from "fs";
import { join, relative, resolve } from "path";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)), "src");
const files = [];

const walk = (dir) => {
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith(".js")) {
      files.push(fullPath);
    }
  }
};

walk(root);

let failed = 0;
for (const file of files) {
  const result = spawnSync(process.execPath, ["--check", file], {
    stdio: "pipe",
    encoding: "utf8",
  });
  if (result.status !== 0) {
    failed += 1;
    console.error(`Syntax check failed: ${relative(process.cwd(), file)}`);
    if (result.stderr) console.error(result.stderr.trim());
  }
}

if (failed > 0) {
  console.error(`${failed} of ${files.length} files failed syntax checks.`);
  process.exit(1);
}

console.log(`Syntax check passed for ${files.length} server files.`);
