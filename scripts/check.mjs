#!/usr/bin/env node
import { execSync } from "child_process";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const run = (label, cmd) => {
  console.log(`\n=== ${label} ===`);
  try {
    execSync(cmd, { stdio: "inherit", cwd: root, shell: true });
    console.log(`${label}: PASS`);
    return true;
  } catch {
    console.error(`${label}: FAIL`);
    return false;
  }
};

let ok = true;
ok = run("TypeScript", "npx tsc --noEmit") && ok;
ok = run("Vite Build", "npx vite build") && ok;
ok = run("Rust Check", "cargo check --manifest-path src-tauri/Cargo.toml") && ok;

console.log(ok ? "\nAll checks passed" : "\nSome checks FAILED");
process.exit(ok ? 0 : 1);
