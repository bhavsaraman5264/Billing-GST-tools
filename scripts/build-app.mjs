/**
 * Builds the site for the phone app and copies it into the native projects.
 *
 *   npm run build:app      → dist-app/ (PUBLIC_APP=1 build), then `cap sync`
 *
 * Same pages and code as the website; see astro.config.mjs for what PUBLIC_APP changes.
 * The service worker and Vercel headers are left out: the app has every file on the phone.
 */
import { execSync } from "node:child_process";
import { rmSync } from "node:fs";

const run = (cmd, env = process.env) => execSync(cmd, { stdio: "inherit", env });

run("npx astro build", { ...process.env, PUBLIC_APP: "1" });
for (const file of ["sw.js", "_headers"]) rmSync(`dist-app/${file}`, { force: true });
run("npx cap sync");
