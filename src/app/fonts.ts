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

/** Arabic: Redaction has no Arabic glyphs, so Arabic pages use Noto Naskh Arabic */
export const notoNaskh = localFont({
  src: [
    { path: "../../fonts/noto-naskh-arabic-arabic-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/noto-naskh-arabic-arabic-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-naskh",
  display: "swap",
  fallback: ["Tahoma", "serif"],
});
