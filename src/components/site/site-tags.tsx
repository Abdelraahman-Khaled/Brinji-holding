import Script from "next/script";
import { Fragment, type ReactNode } from "react";
import { parseDocument } from "htmlparser2";
import render from "dom-serializer";
import type { ChildNode, Element } from "domhandler";

/** React attribute names for the few HTML ones that differ */
const ATTR_NAMES: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  charset: "charSet",
  crossorigin: "crossOrigin",
  "http-equiv": "httpEquiv",
  referrerpolicy: "referrerPolicy",
  nomodule: "noModule",
};

function reactAttrs(el: Element) {
  const out: Record<string, string | boolean> = {};
  for (const [name, value] of Object.entries(el.attribs)) {
    if (name.startsWith("on") || name === "style") continue;
    out[ATTR_NAMES[name] ?? name] = value === "" && ["async", "defer", "nomodule"].includes(name) ? true : value;
  }
  return out;
}

const innerHtml = (el: Element) => render(el.children, { decodeEntities: false });

function toNode(node: ChildNode, id: string): ReactNode {
  if (node.type === "text") return null; // whitespace between tags
  if (node.type !== "tag" && node.type !== "script" && node.type !== "style") return null; // comments
  const el = node as Element;
  switch (el.name) {
    case "script": {
      const { src, ...attrs } = reactAttrs(el);
      // Analytics and pixels: next/script runs them after hydration, even inside streamed content
      return typeof src === "string" ? (
        <Script key={id} id={id} src={src} strategy="afterInteractive" {...attrs} />
      ) : (
        <Script key={id} id={id} strategy="afterInteractive" {...attrs} dangerouslySetInnerHTML={{ __html: innerHtml(el) }} />
      );
    }
    case "noscript":
      return <noscript key={id} dangerouslySetInnerHTML={{ __html: innerHtml(el) }} />;
    case "meta":
      return <meta key={id} {...reactAttrs(el)} />;
    case "link":
      return <link key={id} {...reactAttrs(el)} />;
    case "style":
      return <style key={id} dangerouslySetInnerHTML={{ __html: innerHtml(el) }} />;
    default:
      // Anything else (e.g. a tracking <img>) is kept as written
      return <div key={id} hidden dangerouslySetInnerHTML={{ __html: render(el, { decodeEntities: false }) }} />;
  }
}

/**
 * Raw HTML from Dashboard → SEO & Tracking (HeaderMetaTag / BodyMetaTag).
 * <meta>/<link> are hoisted into <head> by React; scripts load via next/script.
 */
export function SiteTags({ html, name }: { html: string; name: string }) {
  if (!html.trim()) return null;
  const doc = parseDocument(html, { decodeEntities: false });
  return <Fragment>{doc.children.map((node, i) => toNode(node, `${name}-${i}`))}</Fragment>;
}
