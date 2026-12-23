import "server-only";
import render from "dom-serializer";
import { isTag, isText, type ChildNode, type Element } from "domhandler";
import { parseDocument } from "htmlparser2";

export interface TocItem {
  id: string;
  text: string;
}

/** Ids the page itself uses: a heading never takes one of them */
const RESERVED_IDS = ["content", "related", "apply", "faq", "faq-title"];

const textOf = (nodes: ChildNode[]): string =>
  nodes.map((n) => (isText(n) ? n.data : isTag(n) ? textOf(n.children) : "")).join("");

const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "section";

/**
 * Prepares stored rich text for the page, so older articles get the same treatment without being saved again:
 * an H1 in the text becomes an H2 (the title is the page's H1), every H2 gets an id for the table of
 * contents, and images without their own alt text use the title.
 */
export function renderArticle(source: string, title: string): { html: string; toc: TocItem[] } {
  const doc = parseDocument(source);
  const toc: TocItem[] = [];
  const used = new Set(RESERVED_IDS);

  const visit = (el: Element) => {
    if (el.name === "h1") el.name = "h2";
    if (el.name === "h2") {
      const text = textOf(el.children).replace(/\s+/g, " ").trim();
      if (text) {
        const base = headingId(text);
        let id = base;
        for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
        used.add(id);
        el.attribs.id = id;
        toc.push({ id, text });
      }
    }
    if (el.name === "img") {
      if (!el.attribs.alt?.trim()) el.attribs.alt = title;
      el.attribs.loading ??= "lazy";
    }
    el.children.forEach((c) => isTag(c) && visit(c));
  };
  doc.children.forEach((c) => isTag(c) && visit(c));

  return { html: render(doc, { encodeEntities: "utf8" }), toc };
}
