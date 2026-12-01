import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * Allow-list for rich text written in the admin (Tiptap output, page copy).
 * Runs on save, so the public site can render the stored HTML as-is.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s", "a",
    "ul", "ol", "li", "blockquote", "img", "figure", "figcaption", "span",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    "*": ["style", "dir"],
  },
  allowedStyles: {
    "*": { "text-align": [/^(left|right|center|justify|start|end)$/] },
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["https"] },
  allowProtocolRelative: false,
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href ?? "";
      const external = /^https?:\/\//i.test(href);
      const out: sanitizeHtml.Attributes = external ? { href, target: "_blank", rel: "noopener noreferrer" } : { href };
      return { tagName, attribs: out };
    },
    b: "strong",
    i: "em",
  },
  exclusiveFilter: (frame) => frame.tag === "img" && !/^(\/uploads\/|\/images\/|https:\/\/)/.test(frame.attribs.src ?? ""),
};

export function sanitizeRichText(html: string) {
  return sanitizeHtml(html, OPTIONS).trim();
}

/** Plain text field: strip every tag */
export function sanitizePlain(text: string) {
  return sanitizeHtml(text, { allowedTags: [], allowedAttributes: {} }).trim();
}
