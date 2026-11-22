// Vite plugin: in islands, replace `I.<name>` (from `import * as I from ".../icons"`) with the
// icon's path string at build time. Each island then carries only the icons it shows, instead
// of every page downloading one shared chunk with all of them. Source stays readable.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ICONS_FILE = fileURLToPath(new URL("../src/components/icons.ts", import.meta.url));
const ISLAND = /[\\/]src[\\/]components[\\/]islands[\\/].+\.tsx$/;
const IMPORT = /^import \* as I from "[^"]*icons";\r?\n/m;
const USE = /(?<![\w.$])I\.([A-Za-z0-9_$]+)/g;

/** name → path data, read from icons.ts (`const name = "…";` and `export { x as name }`). */
function readIcons() {
  const src = readFileSync(ICONS_FILE, "utf8");
  const consts = new Map();
  for (const m of src.matchAll(/(?:export )?const (\w+) =\s*("(?:[^"\\]|\\.)*");/g))
    consts.set(m[1], JSON.parse(m[2]));
  const icons = new Map(consts);
  for (const m of src.matchAll(/export \{([^}]*)\};/g))
    for (const part of m[1].split(",")) {
      const [local, name] = part.split(" as ").map((s) => s.trim());
      if (local && name && consts.has(local)) icons.set(name, consts.get(local));
    }
  return icons;
}

/** @returns {import("vite").Plugin} */
export function inlineIcons() {
  let icons;
  return {
    name: "inline-icons",
    enforce: "pre",
    buildStart() {
      icons = readIcons(); // re-read on each build / dev restart
      this.addWatchFile(ICONS_FILE);
    },
    transform(code, id) {
      const file = id.split("?")[0];
      if (!ISLAND.test(file) || !IMPORT.test(code)) return null;
      icons ??= readIcons();
      const out = code.replace(IMPORT, "").replace(USE, (_, name) => {
        if (!icons.has(name)) this.error(`Unknown icon "I.${name}" in ${file}`);
        return JSON.stringify(icons.get(name));
      });
      return { code: out, map: null };
    },
  };
}
