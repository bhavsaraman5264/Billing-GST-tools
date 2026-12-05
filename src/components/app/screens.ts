/**
 * The phone app's own screens. The router imports this only in the PUBLIC_APP build
 * (`await import()` behind the env check), so the website build never contains them.
 */
export { default as AppHome } from "./AppHome.astro";
export { default as AppToolList } from "./AppToolList.astro";
export { default as AppMore } from "./AppMore.astro";
export { default as AppDataScreen } from "./AppDataScreen.astro";
export { default as AppFeedbackScreen } from "./AppFeedbackScreen.astro";
