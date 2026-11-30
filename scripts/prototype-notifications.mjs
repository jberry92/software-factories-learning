// THROWAWAY: run from this prototype worktree, never against a production DB.
import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

if (!existsSync("data.db")) {
  console.log("Creating this worktree's local demo database.");
  const seed = spawnSync("npm", ["run", "db:seed"], { stdio: "inherit" });
  if (seed.status !== 0) process.exit(seed.status ?? 1);
}

console.log(`
THROWAWAY notification concepts — no notification persistence or delivery.
http://localhost:5184/courses/introduction-to-typescript/lessons/3?variant=A
Use DevUI to select Sarah Chen (Instructor) or James Park (Student), country US.
The prototype's audience selector changes sample notifications, not your login.
`);
const server = spawnSync(
  "npm",
  ["run", "dev", "--", "--port", "5184", "--strictPort"],
  { stdio: "inherit" }
);
process.exit(server.status ?? 1);
