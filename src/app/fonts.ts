import localFont from "next/font/local";

/**
 * Both families are self-hosted from /fonts (SIL OFL 1.1) so builds never depend on
 * reaching Google Fonts (important for Docker builds on the VPS).
 */

/** English: Redaction */
export const redaction = localFont({
  src: [
    { path: "../../fonts/redaction-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/redaction-latin-400-italic.woff2", weight: "400", style: "italic" },
    { path: "../../fonts/redaction-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-redaction",
  display: "swap",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

/**
 * Arabic: Almarai (Redaction has no Arabic glyphs). Only the weights the site uses (400, 700).
 * Not preloaded: next/font preloads per family on every page of the layout, so English pages were
 * downloading the Arabic files too. Arabic pages fetch them as soon as their CSS needs them (display: swap).
 */
export const almarai = localFont({
  src: [
    { path: "../../fonts/almarai-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/almarai-arabic-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-arabic",
  display: "swap",
  preload: false,
  fallback: ["Tahoma", "sans-serif"],
});
