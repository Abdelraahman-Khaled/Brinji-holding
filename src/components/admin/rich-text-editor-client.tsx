"use client";

import dynamic from "next/dynamic";

/**
 * The editor (RichTextEditor.tsx, copied from the Dr-saigh dashboard) only works in the browser:
 * rendering it on the server loads prosemirror-tables twice. Load it client-side only.
 */
const RichTextEditor = dynamic(() => import("./RichTextEditor"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center rounded-xl border border-gray-200 p-8 text-gray-400">
      <div className="animate-pulse">Loading Editor...</div>
    </div>
  ),
});

export default RichTextEditor;
