"use client";

import { useId, useMemo, useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { FieldShell } from "@/components/admin/fields";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { RedirectInput } from "@/lib/validations/redirects";
import type { SitePage } from "@/server/site-pages";

const MAX_SHOWN = 60;

/** Address field: any link can be typed or pasted, and it searches the pages of the site by title or address */
export function PagePicker({
  name,
  label,
  hint,
  placeholder,
  pages,
}: {
  name: "source" | "destination";
  label: string;
  hint: React.ReactNode;
  placeholder: string;
  pages: SitePage[];
}) {
  const { control } = useFormContext<RedirectInput>();
  const {
    field: { value, onChange, onBlur, ref },
    fieldState,
  } = useController({ control, name });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const listId = useId();
  const id = `f-${name}`;

  const selected = pages.find((p) => p.path === value);
  const matches = useMemo(() => {
    const words = selected ? [] : value.toLowerCase().split(/\s+/).filter(Boolean);
    return pages.filter((p) => words.every((w) => `${p.title} ${p.path}`.toLowerCase().includes(w)));
  }, [pages, value, selected]);
  const shown = matches.slice(0, MAX_SHOWN);

  const choose = (page: SitePage) => {
    onChange(page.path);
    setOpen(false);
    setActive(-1);
  };

  return (
    <FieldShell
      id={id}
      label={label}
      error={fieldState.error?.message}
      hint={selected ? <span className="text-teal-dark">{`${selected.kind}: ${selected.title}`}</span> : hint}
    >
      {/* The list floats over the form: if it pushed the buttons, closing it would move them from under a click */}
      <div className="relative">
        <Input
          id={id}
          dir="ltr"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
          aria-invalid={!!fieldState.error}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          className="bg-white"
          name={name}
          ref={ref}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            onBlur();
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setOpen(true);
              if (shown.length) setActive((a) => (e.key === "ArrowDown" ? (a + 1) % shown.length : a <= 0 ? shown.length - 1 : a - 1));
            } else if (e.key === "Enter" && open && shown[active]) {
              e.preventDefault();
              choose(shown[active]);
            } else if (e.key === "Escape" && open) {
              e.preventDefault();
              e.stopPropagation(); // the dialog stays open: see its onEscapeKeyDown
              setOpen(false);
            }
          }}
        />
        {open && shown.length ? (
          <ul id={listId} role="listbox" aria-label={label} className="absolute inset-x-0 top-full z-10 mt-1 max-h-56 overflow-y-auto border border-black/10 bg-white shadow-lg">
            {shown.map((p, i) => (
              <li
                key={p.path}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={p.path === value}
                ref={i === active ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined}
                onMouseDown={(e) => {
                  e.preventDefault(); // keep the focus in the field
                  choose(p);
                }}
                className={cn("cursor-pointer px-3 py-2 hover:bg-gray-light", i === active && "bg-gray-light")}
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span dir="auto" className="min-w-0 truncate text-[0.8125rem] font-semibold text-teal-dark">
                    {p.title}
                  </span>
                  <span className="shrink-0 text-[0.6875rem] text-gray-text">{p.kind}</span>
                </span>
                <bdi dir="ltr" className="block truncate text-[0.75rem] text-gray-text">
                  {p.path}
                </bdi>
              </li>
            ))}
            {matches.length > shown.length ? (
              <li role="presentation" className="px-3 py-2 text-[0.75rem] text-gray-text">
                {matches.length - shown.length} more. Type to narrow the list.
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </FieldShell>
  );
}
