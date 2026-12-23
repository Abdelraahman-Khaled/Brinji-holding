"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, CheckCircle2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useState } from "react";
import { useForm, type FieldError } from "react-hook-form";
import { CONTACT_TOPICS, contactSchema, type ContactInput, type ContactTopic } from "@/lib/validations/contact";
import { cn } from "@/lib/utils";
import { submitContact } from "@/server/actions/site";
import { useTurnstile } from "./turnstile";

const fieldClass =
  "peer block w-full border-0 border-b border-primary bg-transparent px-1 py-3 text-14 text-teal-dark placeholder:text-gray-mid focus:border-b-2 focus:outline-none aria-invalid:border-destructive md:text-18 lg:h-d-86 lg:border-b-2 lg:px-0 lg:pt-d-42 lg:pb-d-12 lg:text-25 lg:leading-d-30";

export function ContactForm({ defaultTopic, page }: { defaultTopic?: ContactTopic; page: string }) {
  const t = useTranslations("form");
  const id = useId();
  const locale = useLocale();
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { attach, getToken, renew } = useTurnstile();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: defaultTopic, fullName: "", email: "", phone: "", message: "", hpField: "", page },
    mode: "onTouched",
  });

  async function onSubmit(values: ContactInput) {
    setFormError(null);
    const proof = getToken();
    if (proof === null) return setFormError(t("errors.captcha"));
    try {
      const result = await submitContact(values, locale, proof);
      if (result.ok) {
        setSent(true);
        reset();
        return;
      }
      // Same Zod schema runs on the server: map its errors back onto the fields
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        setError(field as keyof ContactInput, { message });
      }
      setFormError(t(result.error === "rateLimited" || result.error === "captcha" ? `errors.${result.error}` : "errors.generic"));
    } catch {
      setFormError(t("errors.generic"));
    }
    renew();
  }

  const error = (field?: FieldError) =>
    field?.message ? (
      <p role="alert" className="mt-1.5 text-[0.8125rem] text-destructive">
        {t(`errors.${field.message}` as "errors.required")}
      </p>
    ) : null;

  // XD band 931px (design px): title baseline 142 down · 886px fields, rules 86/87/86 apart, message 198 · Send 229×60, 35 below
  return (
    <section className="bg-gray-light py-20 lg:py-d-76" aria-labelledby={`${id}-title`}>
      <div className="container-site">
        <h2 id={`${id}-title`} className="text-center text-54 font-normal lg:text-73 lg:leading-d-88">
          {t("title")}
        </h2>

        {sent ? (
          <div className="mx-auto mt-12 flex max-w-[49rem] flex-col items-center gap-5 text-center" role="status">
            <CheckCircle2 className="size-12 text-primary" strokeWidth={1.5} />
            <p className="text-18 text-teal-dark">{t("success")}</p>
            <button type="button" onClick={() => setSent(false)} className="text-14 font-bold text-primary underline underline-offset-4">
              {t("sendAnother")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto mt-10 flex max-w-[49rem] flex-col gap-5 lg:mt-d-53 lg:max-w-d-886 lg:gap-0">
            {/* honeypot */}
            <div aria-hidden className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Leave this empty
                <input type="text" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" {...register("hpField")} />
              </label>
            </div>
            <input type="hidden" {...register("page")} />

            <div>
              <label htmlFor={`${id}-topic`} className="sr-only">{t("topic")}</label>
              <div className="relative">
                <select
                  id={`${id}-topic`}
                  defaultValue=""
                  aria-invalid={!!errors.topic}
                  className={cn(fieldClass, "appearance-none pe-8 invalid:text-gray-mid")}
                  required
                  {...register("topic")}
                >
                  <option value="" disabled>
                    {t("topic")}
                  </option>
                  {CONTACT_TOPICS.map((topic) => (
                    <option key={topic} value={topic}>
                      {t(`topics.${topic}`)}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden className="pointer-events-none absolute end-1 top-1/2 size-4 -translate-y-1/2 text-teal-dark lg:top-auto lg:bottom-d-20 lg:translate-y-0" />
              </div>
              {error(errors.topic)}
            </div>

            {(
              [
                { name: "fullName", type: "text", autoComplete: "name" },
                { name: "email", type: "email", autoComplete: "email" },
                { name: "phone", type: "tel", autoComplete: "tel" },
              ] as const
            ).map((f) => (
              <div key={f.name} className={f.name === "email" ? "lg:mt-d-1" : undefined}>
                <label htmlFor={`${id}-${f.name}`} className="sr-only">{t(f.name)}</label>
                <input
                  id={`${id}-${f.name}`}
                  type={f.type}
                  autoComplete={f.autoComplete}
                  placeholder={t(f.name)}
                  aria-invalid={!!errors[f.name]}
                  dir={f.type === "text" ? undefined : "ltr"}
                  className={cn(fieldClass, f.type !== "text" && "rtl:text-right")}
                  {...register(f.name)}
                />
                {error(errors[f.name])}
              </div>
            ))}

            <div>
              <label htmlFor={`${id}-message`} className="sr-only">{t("message")}</label>
              <textarea
                id={`${id}-message`}
                rows={4}
                placeholder={t("message")}
                aria-invalid={!!errors.message}
                className={cn(fieldClass, "resize-y lg:h-d-198 lg:resize-none lg:pt-d-44")}
                {...register("message")}
              />
              {error(errors.message)}
            </div>

            <div ref={attach} className="empty:-mt-5 lg:mt-d-35 lg:empty:mt-0" />

            {formError ? (
              <p role="alert" className="text-14 text-destructive">
                {formError}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-4 self-end bg-primary px-14 py-2.5 text-18 font-bold text-white transition-colors hover:bg-teal-dark disabled:opacity-60 lg:mt-d-35 lg:h-d-60 lg:w-d-229 lg:p-0 lg:text-25"
            >
              {isSubmitting ? t("sending") : t("send")}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
