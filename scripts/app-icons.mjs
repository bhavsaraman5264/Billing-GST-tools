/**
 * Makes the Android app icon and splash logo from the "Mohar" logo (public/favicon.svg, light
 * colours), so the app never shows Capacitor's default icon.
 *
 *   node scripts/app-icons.mjs
 *
 * Writes into mobile/android/app/src/main/res: legacy icons (ic_launcher, ic_launcher_round),
 * the adaptive icon foreground (on the colour in values/ic_launcher_background.xml) and
 * drawable-nodpi/splash_logo.png. Uses sharp, which Astro already installs. Run it again when
 * the logo changes, then commit the PNGs.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const RES = "mobile/android/app/src/main/res";
const ACCENT = "#bf3f0b"; // keep in step with --c-accent (light) in src/styles/global.css
const ON_ACCENT = "#ffffff";

// Same drawing as public/favicon.svg, with the light colours written out.
const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <g transform="rotate(-12 32 32)">
    <circle cx="32" cy="32" r="30" fill="${ACCENT}"/>
    <circle cx="32" cy="32" r="23.5" fill="none" stroke="${ON_ACCENT}" stroke-width="2.4"/>
    <path fill="${ON_ACCENT}" transform="translate(21.015 45.5) scale(0.038 -0.038)" d="M245 0L65 314L65 388L125 388Q178 388 214 411.5Q250 435 260 477L65 477L65 551L259 551Q250 589 222 614.5Q194 640 144 640L65 640L65 714L516 714L516 640L359 640Q394 602 403 551L516 551L516 477L405 477Q395 403 348 361.5Q301 320 227 305L423 0Z"/>
  </g>
</svg>`;

/** The logo `size` px wide, centred on a transparent `canvas` px square. */
async function png(canvas, size, file) {
  const art = await sharp(Buffer.from(logo), { density: 72 * (size / 64) * 2 })
    .resize(size, size)
    .png()
    .toBuffer();
  const pad = Math.round((canvas - size) / 2);
  mkdirSync(join(file, ".."), { recursive: true });
  await sharp({
    create: {
      width: canvas,
      height: canvas,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: art, left: pad, top: pad }])
    .png()
    .toFile(file);
}

const DENSITIES = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
for (const [name, scale] of Object.entries(DENSITIES)) {
  const dir = join(RES, `mipmap-${name}`);
  // Legacy icons (Android 7): 48 dp, the round stamp almost edge to edge.
  await png(48 * scale, Math.round(44 * scale), join(dir, "ic_launcher.png"));
  await png(48 * scale, Math.round(44 * scale), join(dir, "ic_launcher_round.png"));
  // Adaptive icon (Android 8+): 108 dp layer; launchers show the middle 72 dp, safe inside 66 dp.
  await png(108 * scale, Math.round(64 * scale), join(dir, "ic_launcher_foreground.png"));
}
await png(288, 288, join(RES, "drawable-nodpi", "splash_logo.png"));
console.log("App icons and splash logo written to", RES);
