"use client";

import { ChevronDown, Wand2 } from "lucide-react";
import { useId, useEffect, useRef } from "react";
import { Controller, useFormContext, useWatch, type FieldValues, type Path } from "react-hook-form";
import { cn } from "@/lib/utils";
import { hyphenate, normalizeSlug, slugify } from "@/lib/validations/common";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { MediaPicker, type MediaItem } from "./media-picker";
import RichTextEditor from "./rich-text-editor-client";

/** Handle exposed by the editor's ref */
export type EditorHandle = { getContent: () => { json: string; html: string } };

/** The editor reports an empty document as "<p></p>"; store it as "" so required checks work */
export const isEmptyHtml = (html: string) => html.replace(/<p>\s*<\/p>|<br\s*\/?>|\s/g, "") === "";

export const LOCALE_META = {
  en: { label: "English", dir: "ltr" as const },
  ar: { label: "العربية", dir: "rtl" as const },
};
export type AdminLocale = keyof typeof LOCALE_META;

function useFieldError(name: string) {
  const { getFieldState, formState } = useFormContext();
  return getFieldState(name, formState).error?.message;
}

export function FieldShell({
  id,
  label,
  hint,
  error,
  children,
  className,
}: {
  id?: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const groupId = useId();
  const labelClass = "text-[0.8125rem] font-semibold text-teal-dark";
  // Without one input to point at (editor, image, checkboxes), the label names the whole group
  const group = !id && !!label;
  return (
    <div className={cn("space-y-1.5", className)} role={group ? "group" : undefined} aria-labelledby={group ? groupId : undefined}>
      {group ? (
        <p id={groupId} className={cn("flex items-center gap-2 leading-none", labelClass)}>
          {label}
        </p>
      ) : label ? (
        <Label htmlFor={id} className={labelClass}>
          {label}
        </Label>
      ) : null}
      {children}
      {error ? (
        <p className="text-[0.8125rem] text-destructive" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[0.75rem] text-gray-text">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField<T extends FieldValues>({
  name,
  label,
  hint,
  textarea,
  rows = 3,
  dir,
  type = "text",
  placeholder,
  maxLength,
  strict,
  min,
  className,
}: {
  name: Path<T>;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  textarea?: boolean;
  rows?: number;
  dir?: "ltr" | "rtl";
  type?: string;
  placeholder?: string;
  maxLength?: number;
  /** Typing stops at maxLength (otherwise the counter turns red and saving is refused) */
  strict?: boolean;
  /** Earliest day a date field offers */
  min?: string;
  className?: string;
}) {
  const { register, control } = useFormContext<T>();
  const error = useFieldError(name);
  const value = useWatch({ control, name }) as string | undefined;
  const id = `f-${name}`;
  const limit = strict ? maxLength : undefined;
  const counter = maxLength ? (
    <span className={cn("float-end tabular-nums", (value?.length ?? 0) > maxLength && "text-destructive")}>
      {value?.length ?? 0}/{maxLength}
    </span>
  ) : null;
  return (
    <FieldShell
      id={id}
      label={label}
      error={error}
      hint={hint || counter ? (
        <>
          {counter}
          {hint}
        </>
      ) : undefined}
      className={className}
    >
      {textarea ? (
        <Textarea id={id} dir={dir} rows={rows} placeholder={placeholder} maxLength={limit} aria-invalid={!!error} className="bg-white" {...register(name)} />
      ) : (
        <Input id={id} dir={dir} type={type} placeholder={placeholder} maxLength={limit} min={min} aria-invalid={!!error} className="bg-white" {...register(name)} />
      )}
    </FieldShell>
  );
}

/** EN and AR inputs side by side for `${base}.en.${field}` / `${base}.ar.${field}` */
export function LocalizedField({
  base = "translations",
  field,
  label,
  hint,
  textarea,
  rows,
  maxLength,
}: {
  base?: string;
  field: string;
  label: string;
  hint?: string;
  textarea?: boolean;
  rows?: number;
  maxLength?: number;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {(Object.keys(LOCALE_META) as AdminLocale[]).map((locale) => (
        <TextField
          key={locale}
          name={field ? `${base}.${locale}.${field}` : `${base}.${locale}`}
          label={
            <>
              {label} <span className="font-normal text-gray-text">· {LOCALE_META[locale].label}</span>
            </>
          }
          hint={hint}
          textarea={textarea}
          rows={rows}
          maxLength={maxLength}
          dir={LOCALE_META[locale].dir}
        />
      ))}
    </div>
  );
}

export function SelectField<T extends FieldValues>({
  name,
  label,
  options,
  placeholder,
  hint,
}: {
  name: Path<T>;
  label: string;
  options: { value: string; label: string }[];
  placeholder?: string;
  hint?: string;
}) {
  const { register } = useFormContext<T>();
  const error = useFieldError(name);
  const id = `f-${name}`;
  return (
    <FieldShell id={id} label={label} error={error} hint={hint}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={!!error}
          className="h-9 w-full appearance-none border border-input bg-white ps-3 pe-9 text-[0.875rem] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
          {...register(name)}
        >
          {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute end-2.5 top-1/2 size-4 -translate-y-1/2 text-gray-text" />
      </div>
    </FieldShell>
  );
}

export function SwitchField<T extends FieldValues>({ name, label, hint }: { name: Path<T>; label: string; hint?: string }) {
  const { control } = useFormContext<T>();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <label className="flex cursor-pointer items-start gap-3">
          <Switch checked={!!field.value} onCheckedChange={field.onChange} className="mt-0.5" />
          <span>
            <span className="block text-[0.8125rem] font-semibold text-teal-dark">{label}</span>
            {hint ? <span className="block text-[0.75rem] text-gray-text">{hint}</span> : null}
          </span>
        </label>
      )}
    />
  );
}

export function CheckboxGroupField<T extends FieldValues>({
  name,
  label,
  options,
  hint,
}: {
  name: Path<T>;
  label: string;
  options: { value: string; label: string }[];
  hint?: string;
}) {
  const { control } = useFormContext<T>();
  const error = useFieldError(name);
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => {
        const value: string[] = field.value ?? [];
        return (
          <FieldShell label={label} error={error} hint={hint}>
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
              {options.map((o) => (
                <label key={o.value} className="flex cursor-pointer items-center gap-2 text-[0.875rem]">
                  <Checkbox
                    checked={value.includes(o.value)}
                    onCheckedChange={(checked) =>
                      field.onChange(checked ? [...value, o.value] : value.filter((v) => v !== o.value))
                    }
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </FieldShell>
        );
      }}
    />
  );
}

export function MediaField<T extends FieldValues>({
  name,
  label,
  hint,
  initial,
  aspect,
  original,
}: {
  name: Path<T>;
  label: string;
  hint?: string;
  initial?: MediaItem | null;
  aspect?: string;
  /** Address of the image the site uses while none is chosen */
  original?: string;
}) {
  const { control } = useFormContext<T>();
  const error = useFieldError(name);
  return (
    <FieldShell label={label} hint={hint} error={error}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => <MediaPicker value={field.value ?? ""} initial={initial} onChange={field.onChange} aspect={aspect} original={original} />}
      />
    </FieldShell>
  );
}

export function RichTextField<T extends FieldValues>({
  name,
  jsonName,
  label,
  dir,
  compact,
  altSource,
}: {
  name: Path<T>;
  jsonName?: Path<T>;
  label: React.ReactNode;
  dir: "ltr" | "rtl";
  compact?: boolean;
  /** Field holding the title used as the default alt text of images in this text */
  altSource?: Path<T>;
}) {
  const { getValues, control, setValue } = useFormContext<T>();
  const error = useFieldError(name);
  const editorRef = useRef<EditorHandle>(null);
  return (
    <FieldShell label={label} error={error}>
      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <RichTextEditor
            ref={editorRef}
            initialHtml={field.value ?? ""}
            direction={dir}
            placeholder={dir === "rtl" ? "اكتب المحتوى هنا..." : "Start typing your content here..."}
            minHeight={compact ? "200px" : "300px"}
            showSaveButton={false}
            getDefaultAlt={altSource ? () => String(getValues(altSource) ?? "").trim() : undefined}
            onContentChange={(html) => {
              field.onChange(isEmptyHtml(html) ? "" : html);
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              if (jsonName) setValue(jsonName, (editorRef.current?.getContent().json ?? "") as any, { shouldDirty: true });
            }}
          />
        )}
      />
    </FieldShell>
  );
}

/**
 * Slug input. Until someone types in it, an empty slug follows the title; spaces become hyphens as
 * they are typed (the server cleans it again, see normalizeSlug).
 */
export function SlugField<T extends FieldValues>({
  name,
  source,
  label = "Slug",
  dir,
  ascii,
  prefix,
}: {
  name: Path<T>;
  source: Path<T>;
  label?: React.ReactNode;
  dir?: "ltr" | "rtl";
  ascii?: boolean;
  prefix?: string;
}) {
  const { register, setValue, getValues, control } = useFormContext<T>();
  const error = useFieldError(name);
  const id = `f-${name}`;
  const field = register(name);
  const title = String(useWatch({ control, name: source }) ?? "");
  const follow = useRef(!getValues(name));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const set = (value: string, validate: boolean) => setValue(name, value as any, { shouldDirty: true, shouldValidate: validate });

  useEffect(() => {
    if (!follow.current || !title) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setValue(name, slugify(title, { ascii }) as any, { shouldDirty: true });
  }, [title, ascii, name, setValue]);
  return (
    <FieldShell id={id} label={label} error={error} hint={prefix ? <span dir="ltr">{prefix}</span> : undefined}>
      <div className="flex gap-2">
        <Input
          id={id}
          dir={dir}
          aria-invalid={!!error}
          className="bg-white"
          {...field}
          onChange={(e) => {
            const el = e.target;
            const caret = el.selectionStart;
            const next = hyphenate(el.value);
            if (next !== el.value) {
              const removed = el.value.length - next.length;
              el.value = next;
              if (caret !== null) el.setSelectionRange(Math.max(0, caret - removed), Math.max(0, caret - removed));
            }
            follow.current = next === "";
            void field.onChange(e);
          }}
          onBlur={(e) => {
            const clean = normalizeSlug(e.target.value);
            if (clean !== e.target.value) set(clean, false);
            void field.onBlur(e);
          }}
        />
        <Button
          type="button"
          variant="outline"
          title="Generate from title"
          aria-label="Generate slug from title"
          onClick={() => set(slugify(title, { ascii }), true)}
        >
          <Wand2 />
        </Button>
      </div>
    </FieldShell>
  );
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="border border-black/5 bg-white p-5 shadow-[0_1px_2px_rgb(0_0_0/0.04)] lg:p-6">
      <header className="mb-5">
        <h2 className="text-[0.9375rem] font-bold">{title}</h2>
        {description ? <p className="mt-1 text-[0.8125rem] text-gray-text">{description}</p> : null}
      </header>
      <div className="space-y-5">{children}</div>
    </section>
  );
}
