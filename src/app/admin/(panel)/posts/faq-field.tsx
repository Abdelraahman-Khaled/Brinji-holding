"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useFieldArray, useFormContext } from "react-hook-form";
import { TextField, type AdminLocale } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { FAQ_MAX } from "@/lib/faq";
import type { PostInput } from "@/lib/validations/content";

/** The article's optional questions and answers in one language */
export function FaqField({ locale, dir }: { locale: AdminLocale; dir: "ltr" | "rtl" }) {
  const name = `translations.${locale}.faq` as const;
  const { control } = useFormContext<PostInput>();
  const { fields, append, remove, move } = useFieldArray({ control, name });

  return (
    <div className="space-y-4">
      {fields.map((field, i) => (
        <div key={field.id} className="space-y-3 border border-black/10 p-4 pb-7">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[0.8125rem] font-semibold text-teal-dark">Question {i + 1}</p>
            <div className="flex gap-1">
              <Button type="button" variant="outline" size="icon-sm" disabled={i === 0} onClick={() => move(i, i - 1)} aria-label={`Move question ${i + 1} up`}>
                <ArrowUp />
              </Button>
              <Button type="button" variant="outline" size="icon-sm" disabled={i === fields.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move question ${i + 1} down`}>
                <ArrowDown />
              </Button>
              <Button type="button" variant="destructive" size="icon-sm" onClick={() => remove(i)} aria-label={`Remove question ${i + 1}`}>
                <Trash2 />
              </Button>
            </div>
          </div>
          <TextField<PostInput> name={`${name}.${i}.question`} label="Question" dir={dir} maxLength={300} />
          <TextField<PostInput> name={`${name}.${i}.answer`} label="Answer" textarea rows={3} dir={dir} maxLength={2000} />
        </div>
      ))}
      <Button type="button" variant="outline" size="sm" disabled={fields.length >= FAQ_MAX} onClick={() => append({ question: "", answer: "" })}>
        <Plus /> Add question
      </Button>
    </div>
  );
}
