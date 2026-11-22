/**
 * Inline SVG icon paths (24×24, stroke-based, 2px stroke). Shared by Icon.astro and Icon.tsx,
 * so pages need no icon font or extra request.
 *
 * Islands import single icons (`import * as I from "../icons"; <Icon d={I.download} />`), so a
 * page only downloads the icons it shows. `ICONS` (every icon by name) is for Astro components
 * and catalog data that pick icons by name; importing it in an island ships all of them.
 */

// Documents
export const invoice =
  "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6M9 9h2";
export const receipt =
  "M5 3v18l2.5-1.5L10 21l2-1.5 2 1.5 2.5-1.5L19 21V3l-2.5 1.5L14 3l-2 1.5L10 3 7.5 4.5zM9 9h6M9 13h6";
export const truck =
  "M3 6h11v10H3zM14 10h4l3 3v3h-7M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3";
export const fileMinus =
  "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 14h6";
export const filePlus =
  "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 11v6M9 14h6";
export const fileCheck =
  "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 14l2 2 4-4";
export const clipboard =
  "M9 4h6v3H9zM9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 12h6M9 16h4";
export const calculator =
  "M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM8 7h8v3H8zM8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01";
export const wallet =
  "M4 7h15a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11v3M16 13h.01";
export const banknote = "M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M6 10v4M18 10v4";
export const cart =
  "M3 4h2l2.4 10.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2M17 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2";
export const wrench =
  "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z";
export const globe =
  "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18";
export const user = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0";
export const home = "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6";
export const idCard =
  "M3 5h18v14H3zM8.5 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4M5.5 16a3 3 0 0 1 6 0M14 9h4M14 13h4";
const packageIcon = "M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5M8 5.25l8 4.5";
export const ruler = "M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2";

// GST tools
export const percent =
  "M19 5L5 19M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4";
export const undo = "M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11";
export const shieldCheck = "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM9 12l2 2 4-4";
export const hash = "M4 9h16M4 15h16M10 3L8 21M16 3l-2 18";
export const compare = "M8 3v18M16 3v18M3 8l5-5 5 5M11 16l5 5 5-5";
export const calendar =
  "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01";
export const clock = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2";
export const trendingUp = "M3 17l6-6 4 4 8-8M15 7h6v6";
export const trendingDown = "M3 7l6 6 4-4 8 8M15 17h6v-6";
export const qr =
  "M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2v2h-2zM19 15h2M15 19v2M19 19h2v2M12 3v4M12 11v2h4M12 17v4";
export const tag = "M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9zM7.5 7.5h.01";
export const zap = "M13 2L4 14h7l-1 8 9-12h-7z";
export const timer = "M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 9v4l2 2M9 2h6";
export const hourglass =
  "M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9";
export const route =
  "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M6 15V9a4 4 0 0 1 4-4h4M18 9v6a4 4 0 0 1-4 4h-4";
export const layers = "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5";
export const link =
  "M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1";
export const type = "M4 7V4h16v3M9 20h6M12 4v16";

// UI
export const search = "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3";
export const sun =
  "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10M12 1v2M12 21v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M1 12h2M21 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4";
export const moon = "M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z";
export const menu = "M4 6h16M4 12h16M4 18h16";
export const arrowLeft = "M19 12H5M11 6l-6 6 6 6";
export const close = "M18 6L6 18M6 6l12 12";
export const chevronRight = "M9 6l6 6-6 6";
export const chevronDown = "M6 9l6 6 6-6";
export const arrowRight = "M5 12h14M13 6l6 6-6 6";
export const check = "M5 12l5 5L20 7";
export const lock = "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4";
export const wifiOff =
  "M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.2-2.8M19 13a10 10 0 0 0-2-1.5M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 10.7 5M12 20h.01";
export const languages =
  "M4 5h8M8 3v2M5.5 5c.5 3 3 6 6.5 7.5M10.5 5c-.5 3-3 6-6.5 7.5M13 21l4-10 4 10M14.5 17.5h5";
export const sparkles =
  "M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8zM19 15l.9 2.1 2.1.9-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z";
export const printer =
  "M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M6 14h12v7H6z";
export const download = "M12 3v12M7 10l5 5 5-5M4 21h16";
export const upload = "M12 21V9M7 14l5-5 5 5M4 3h16";
export const share =
  "M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8.6 13.5l6.8 4M15.4 6.5l-6.8 4";
export const plus = "M12 5v14M5 12h14";
export const trash = "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3";
export const copy = "M9 9h11v11H9zM5 15H4V4h11v1";
export const eye =
  "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6";
export const edit = "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4";
export const image = "M4 4h16v16H4zM9 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3M20 15l-5-5L4 20";
export const save = "M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7";
export const info = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 11v5M12 8h.01";
export const alert = "M12 3l10 18H2zM12 10v4M12 17h.01";

export { packageIcon as package };

export const ICONS = {
  invoice,
  receipt,
  truck,
  fileMinus,
  filePlus,
  fileCheck,
  clipboard,
  calculator,
  wallet,
  banknote,
  cart,
  wrench,
  globe,
  user,
  home,
  idCard,
  package: packageIcon,
  ruler,
  percent,
  undo,
  shieldCheck,
  hash,
  compare,
  calendar,
  clock,
  trendingUp,
  trendingDown,
  qr,
  tag,
  zap,
  timer,
  hourglass,
  route,
  layers,
  link,
  type,
  search,
  sun,
  moon,
  menu,
  arrowLeft,
  close,
  chevronRight,
  chevronDown,
  arrowRight,
  check,
  lock,
  wifiOff,
  languages,
  sparkles,
  printer,
  download,
  upload,
  share,
  plus,
  trash,
  copy,
  eye,
  edit,
  image,
  save,
  info,
  alert,
} as const;

export type IconName = keyof typeof ICONS;
