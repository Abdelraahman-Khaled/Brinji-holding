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

/** Arabic: Almarai (Redaction has no Arabic glyphs) */
export const almarai = localFont({
  src: [
    { path: "../../fonts/almarai-arabic-300-normal.woff2", weight: "300", style: "normal" },
    { path: "../../fonts/almarai-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/almarai-arabic-700-normal.woff2", weight: "700", style: "normal" },
    { path: "../../fonts/almarai-arabic-800-normal.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-arabic",
  display: "swap",
  fallback: ["Tahoma", "sans-serif"],
});
