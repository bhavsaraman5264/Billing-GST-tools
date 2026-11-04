import type { APIRoute, GetStaticPaths } from "astro";
import { searchIndex } from "../../data/search-index";
import { LOCALES, type Locale } from "../../i18n/t";

export const getStaticPaths: GetStaticPaths = () =>
  LOCALES.map((locale) => ({ params: { locale } }));

/** Search index, loaded by the palette only when it is opened (keeps every page's HTML small). */
export const GET: APIRoute = ({ params }) =>
  new Response(JSON.stringify(searchIndex(params.locale as Locale)), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
