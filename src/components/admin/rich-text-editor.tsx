"use client";

import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import TextAlign from "@tiptap/extension-text-align";
import { Placeholder } from "@tiptap/extensions";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { MediaLibraryDialog } from "./media-picker";

function ToolButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={active}
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={onClick}
          className={cn(
            "inline-flex size-8 items-center justify-center text-teal-dark transition-colors hover:bg-black/5 disabled:opacity-40 [&_svg]:size-4",
            active && "bg-primary/15 text-primary",
          )}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function Toolbar({ editor, onImage }: { editor: Editor; onImage: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      left: e.isActive({ textAlign: "left" }),
      center: e.isActive({ textAlign: "center" }),
      right: e.isActive({ textAlign: "right" }),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  function setLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (https://… or /en/page)", previous ?? "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  const sep = <span aria-hidden className="mx-1 h-5 w-px bg-black/10" />;

  return (
    <div className="sticky top-16 z-10 flex flex-wrap items-center gap-0.5 border-b border-black/10 bg-white px-2 py-1.5" role="toolbar" aria-label="Formatting">
      <ToolButton label="Heading 2" active={s.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        <Heading2 />
      </ToolButton>
      <ToolButton label="Heading 3" active={s.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
        <Heading3 />
      </ToolButton>
      {sep}
      <ToolButton label="Bold" active={s.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <Bold />
      </ToolButton>
      <ToolButton label="Italic" active={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <Italic />
      </ToolButton>
      <ToolButton label="Underline" active={s.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <UnderlineIcon />
      </ToolButton>
      <ToolButton label="Strikethrough" active={s.strike} onClick={() => editor.chain().focus().toggleStrike().run()}>
        <Strikethrough />
      </ToolButton>
      {sep}
      <ToolButton label="Bullet list" active={s.bullet} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <List />
      </ToolButton>
      <ToolButton label="Numbered list" active={s.ordered} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrdered />
      </ToolButton>
      <ToolButton label="Quote" active={s.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        <Quote />
      </ToolButton>
      <ToolButton label="Divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <Minus />
      </ToolButton>
      {sep}
      <ToolButton label="Align start" active={s.left} onClick={() => editor.chain().focus().setTextAlign("left").run()}>
        <AlignLeft />
      </ToolButton>
      <ToolButton label="Align center" active={s.center} onClick={() => editor.chain().focus().setTextAlign("center").run()}>
        <AlignCenter />
      </ToolButton>
      <ToolButton label="Align end" active={s.right} onClick={() => editor.chain().focus().setTextAlign("right").run()}>
        <AlignRight />
      </ToolButton>
      {sep}
      <ToolButton label="Add link" active={s.link} onClick={setLink}>
        <Link2 />
      </ToolButton>
      <ToolButton label="Remove link" disabled={!s.link} onClick={() => editor.chain().focus().unsetLink().run()}>
        <Unlink />
      </ToolButton>
      <ToolButton label="Insert image" onClick={onImage}>
        <ImagePlus />
      </ToolButton>
      {sep}
      <ToolButton label="Undo" disabled={!s.canUndo} onClick={() => editor.chain().focus().undo().run()}>
        <Undo2 />
      </ToolButton>
      <ToolButton label="Redo" disabled={!s.canRedo} onClick={() => editor.chain().focus().redo().run()}>
        <Redo2 />
      </ToolButton>
    </div>
  );
}

/**
 * Tiptap editor. Emits HTML (rendered on the site after server-side sanitising) and the
 * ProseMirror JSON (kept for future re-editing/migrations).
 */
export function RichTextEditor({
  value,
  onChange,
  dir = "ltr",
  placeholder = "Start writing…",
  invalid,
  compact,
}: {
  value: string;
  onChange: (html: string, json: unknown) => void;
  dir?: "ltr" | "rtl";
  placeholder?: string;
  invalid?: boolean;
  compact?: boolean;
}) {
  const [pickImage, setPickImage] = useState(false);
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      ImageExtension.configure({ HTMLAttributes: { loading: "lazy" } }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder }),
    ],
    content: value,
    editorProps: {
      attributes: {
        dir,
        class: cn("prose-brand max-w-none text-[0.9375rem]", compact && "!min-h-28"),
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML(), e.getJSON()),
  });

  return (
    <div className={cn("tiptap-content border bg-white", invalid ? "border-destructive" : "border-input focus-within:border-primary")}>
      {editor ? <Toolbar editor={editor} onImage={() => setPickImage(true)} /> : <div className="h-11 border-b border-black/10" />}
      <EditorContent editor={editor} />
      <MediaLibraryDialog
        open={pickImage}
        onOpenChange={setPickImage}
        onSelect={(item) =>
          editor
            ?.chain()
            .focus()
            .setImage({ src: item.path, alt: (dir === "rtl" ? item.altAr : item.altEn) ?? "", width: item.width, height: item.height } as never)
            .run()
        }
      />
    </div>
  );
}
