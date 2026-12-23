import type { JsonLdNode } from "@/lib/schema";

/** schema.org data for search engines */
export function JsonLd({ nodes }: { nodes: JsonLdNode[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
