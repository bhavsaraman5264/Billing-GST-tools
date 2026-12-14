# Phone app (Android, later iOS)

The same site, packaged as an app with [Capacitor](https://capacitorjs.com). Every tool, the
PDF engine, Hindi and saving on the device are the website's code. Only the frame is different:
an app bar, five tabs (Home · Bills · GST · Calculators · More) that swipe sideways under a
floating tab bar, and screens that slide in without a page load.

## How it works

```
src/ (one codebase)
  ├─ npm run build      → dist/      → website
  └─ npm run build:app  → dist-app/  → mobile/android (Capacitor) → APK / Play Store
```

- `npm run build:app` (`scripts/build-app.mjs`) builds with `PUBLIC_APP=1` into `dist-app/` and
  runs `cap sync`, which copies it into `mobile/android/app/src/main/assets/public`.
- In that build the router renders the app screens in `src/components/app` (`AppHome`,
  `AppMain`, `AppToolList`, `AppDataScreen`, `AppFeedbackScreen`), and `ToolLayout` renders each
  tool as `AppToolScreen`. The page copy (how to use, FAQ) is in the "?" help sheet.
- The five tabs are one screen (`AppMain`): every tab's page renders it, opened on that tab.
  Swiping is `islands/app/pager.ts`, its numbers and rules `src/lib/pager.ts` (tested). Back on a
  tab goes to Home; back on Home sends the app to the background. Add `data-swipe-off` to anything
  inside a tab that needs sideways drags for itself.
- `AppLayout` uses Astro's ClientRouter, so screens change without a page load.
  `src/components/islands/app/shell.ts` runs once per start: Android back button, theme and
  status bar, help sheet, language choice.
- Links end in `.html` in the app build (`localePath()`): the app's file server finds pages only
  by file name.
- Downloads go to the phone's share sheet (`islands/ui/save-file.ts`, `islands/app/native-file.ts`):
  save to Files or Drive, WhatsApp, Print.
- Texts that say "this browser" have app wording in `src/i18n/app-en.json` / `app-hi.json`.
- The app opens in the language chosen under More → Language. On the first start it uses the
  phone's language.

App-only code always sits behind `import.meta.env.PUBLIC_APP === "1"`, written out at each place
(not through an exported constant), so the website build drops it. `npm run ci` checks the
website; it never contains Capacitor code.

## Build and run on a phone

1. `npm run build:app`
2. Android Studio: `npm run app:android` (opens `mobile/android`). If Gradle complains about the
   Java version, set **Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle
   JDK** to **jbr-21**. Capacitor 8 needs Java 21, and Gradle 8.14 does not run on Android
   Studio's own Java 25.
3. Connect the phone (USB debugging on) and press Run.

From the command line instead:

```sh
# PowerShell
$env:JAVA_HOME = "$env:USERPROFILE\.jdks\jbr-21.0.11"
cd mobile/android; .\gradlew.bat installDebug
```

## Other scripts

| Command                            | What it does                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| `node scripts/app-icons.mjs`       | App icon and splash logo from the Mohar logo (run again if the logo changes)               |
| `node scripts/app-perf.mjs [runs]` | Times app start, screen changes and PDF on the USB-connected phone (app must be installed) |

## Still to do before the stores

- Real app name and package id (`appId` in `capacitor.config.json` is a placeholder; it can't
  change after the first Play Store upload).
- Privacy policy page and the "not linked to GSTN/CBIC" disclaimer (both stores ask for them).
- iOS: `npx cap add ios` on a Mac (or a cloud Mac), then the same steps in Xcode.
- A copy of the saved data in a phone file, in case the system clears the WebView's storage.
- Android WebView older than 140: the status bar shows the phone's background colour instead of
  the app bar's (Capacitor keeps the page below it to avoid a WebView bug).
