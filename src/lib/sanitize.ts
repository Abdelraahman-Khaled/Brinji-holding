import "server-only";
import sanitizeHtml from "sanitize-html";

/**
 * Allow-list for rich text written in the admin (Tiptap output, page copy).
 * Runs on save, so the public site can render the stored HTML as-is.
 */
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "a",
    "ul", "ol", "li", "blockquote", "img", "figure", "figcaption", "span",
    "mark", "sub", "sup", "pre", "code",
    "table", "colgroup", "col", "thead", "tbody", "tr", "th", "td",
    "iframe", "label", "input", "div",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel"],
    img: ["src", "alt", "width", "height"],
    th: ["colspan", "rowspan", "colwidth"],
    td: ["colspan", "rowspan", "colwidth"],
    col: ["style"],
    ul: ["data-type"],
    li: ["data-type", "data-checked"],
    input: ["type", "checked", "disabled"],
    iframe: ["src", "class", "allowfullscreen", "frameborder"],
    "*": ["style", "dir"],
  },
  allowedStyles: {
    "*": { "text-align": [/^(left|right|center|justify|start|end)$/] },
    col: { width: [/^\d+px$/], "min-width": [/^\d+px$/] },
    table: { width: [/^\d+px$/], "min-width": [/^\d+px$/] },
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["https"], iframe: ["https"] },
  // Video embeds from the editor: YouTube / Vimeo players only
  allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com", "player.vimeo.com"],
  allowProtocolRelative: false,
  transformTags: {
    // Task list checkboxes are display-only on the site
    input: (tagName, attribs) =>
      attribs.type === "checkbox"
        ? { tagName, attribs: { type: "checkbox", disabled: "", ...(attribs.checked !== undefined ? { checked: "" } : {}) } }
        : { tagName: "span", attribs: {} },
    a: (tagName, attribs) => {
      const href = attribs.href ?? "";
      const external = /^https?:\/\//i.test(href);
      const out: sanitizeHtml.Attributes = external ? { href, target: "_blank", rel: "noopener noreferrer" } : { href };
      return { tagName, attribs: out };
    },
    // One H1 per page: the title
    h1: "h2",
    b: "strong",
    i: "em",
  },
  exclusiveFilter: (frame) =>
    (frame.tag === "img" && !/^(\/uploads\/|\/images\/|https:\/\/)/.test(frame.attribs.src ?? "")) ||
    (frame.tag === "iframe" && !/^https:\/\/(www\.youtube(-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/)/.test(frame.attribs.src ?? "")),
};

export function sanitizeRichText(html: string) {
  return sanitizeHtml(html, OPTIONS).trim();
}

/** Plain text field: strip every tag */
export function sanitizePlain(text: string) {
  return sanitizeHtml(text, { allowedTags: [], allowedAttributes: {} }).trim();
}
