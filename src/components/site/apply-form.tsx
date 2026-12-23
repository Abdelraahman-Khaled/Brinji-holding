"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, FileText, Paperclip } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";
import { useForm, type FieldError } from "react-hook-form";
import { Link } from "@/i18n/navigation";
import { ROUTES } from "@/lib/site";
import { cn } from "@/lib/utils";
import { applicationSchema, checkCvFile, CV_ACCEPT, type ApplicationInput, type CvError } from "@/lib/validations/careers";
import { submitApplication } from "@/server/actions/careers";
import { useTurnstile } from "./turnstile";

const fieldClass =
  "block w-full border-0 border-b border-primary bg-transparent px-1 py-3 text-14 text-teal-dark placeholder:text-gray-text/90 focus:border-b-2 focus:outline-none aria-invalid:border-destructive md:text-18 lg:text-25";

export function ApplyForm({ jobId }: { jobId: string }) {
  const t = useTranslations("careers.apply");
  const locale = useLocale();
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState<CvError | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const { attach, getToken, renew } = useTurnstile();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues: { jobId, fullName: "", email: "", phone: "", message: "", hpField: "" },
    mode: "onTouched",
  });

  const msg = (key?: string) => (key ? t(`errors.${key}` as "errors.required") : null);
  const error = (field?: FieldError) =>
    field?.message ? (
      <p role="alert" className="mt-1.5 text-[0.8125rem] text-destructive">
        {msg(field.message)}
      </p>
    ) : null;

  async function onValid(values: ApplicationInput) {
    setFormError(null);
    const cvProblem = checkCvFile(file);
    setCvError(cvProblem);
    if (cvProblem || !file) return;
    const proof = getToken();
    if (proof === null) return setFormError(msg("captcha"));

    const data = new FormData();
    for (const [k, v] of Object.entries(values)) data.append(k, String(v ?? ""));
    data.append("cv", file);
    data.append("captcha", proof);
    try {
      const res = await submitApplication(data, locale);
      if (res.ok) {
        setSent(true);
        return;
      }
      for (const [name, key] of Object.entries(res.fieldErrors ?? {})) {
        if (name === "cv") setCvError(key as CvError);
        else setError(name as keyof ApplicationInput, { message: key });
      }
      setFormError(msg(res.error));
    } catch {
      setFormError(msg("generic"));
    }
    renew();
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-5 bg-gray-light px-6 py-14 text-center" role="status">
        <CheckCircle2 className="size-12 text-primary" strokeWidth={1.5} />
        <p className="max-w-lg text-18 text-teal-dark">{t("success")}</p>
        <Link href={ROUTES.careers} className="text-14 font-bold text-primary underline underline-offset-4">
          {t("another")}
        </Link>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onValid, () => setCvError(checkCvFile(file)))}
      noValidate
      className="flex flex-col gap-5 bg-gray-light p-6 md:p-10"
      aria-labelledby={`${id}-title`}
    >
      <div>
        <h2 id={`${id}-title`} className="text-34 font-normal">
          {t("title")}
        </h2>
        <p className="mt-2 text-14 md:text-18">{t("intro")}</p>
      </div>

      <input type="hidden" {...register("jobId")} />
      <div aria-hidden className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
        <input type="text" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" {...register("hpField")} />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {(
          [
            { name: "fullName", type: "text", autoComplete: "name", span: true },
            { name: "email", type: "email", autoComplete: "email" },
            { name: "phone", type: "tel", autoComplete: "tel" },
          ] as const
        ).map((f) => (
          <div key={f.name} className={cn("span" in f && "md:col-span-2")}>
            <label htmlFor={`${id}-${f.name}`} className="sr-only">
              {t(f.name)}
            </label>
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
      </div>

      <div>
        <label htmlFor={`${id}-message`} className="sr-only">
          {t("message")}
        </label>
        <textarea id={`${id}-message`} rows={3} placeholder={t("message")} className={cn(fieldClass, "resize-y")} {...register("message")} />
        {error(errors.message)}
      </div>

      <div>
        <p className="text-14 font-bold text-teal-dark md:text-18">{t("cv")}</p>
        <p className="text-[0.8125rem] text-gray-text">{t("cvHint")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <input
            ref={fileRef}
            id={`${id}-cv`}
            type="file"
            accept={CV_ACCEPT}
            className="sr-only"
            aria-invalid={!!cvError}
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setFile(f);
              setCvError(f ? checkCvFile(f) : null);
            }}
          />
          <label
            htmlFor={`${id}-cv`}
            className="inline-flex cursor-pointer items-center gap-2 border border-primary px-5 py-2 text-14 font-bold text-primary transition-colors hover:bg-primary hover:text-white"
          >
            <Paperclip className="size-4" aria-hidden /> {t("chooseFile")}
          </label>
          <span className="inline-flex min-w-0 items-center gap-2 text-14 text-gray-text">
            {file ? <FileText className="size-4 shrink-0 text-primary" aria-hidden /> : null}
            <span className="truncate" dir="auto">
              {file ? `${file.name} (${(file.size / 1024 / 1024).toFixed(1)} MB)` : t("noFile")}
            </span>
          </span>
        </div>
        {cvError ? (
          <p role="alert" className="mt-1.5 text-[0.8125rem] text-destructive">
            {msg(cvError)}
          </p>
        ) : null}
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-14">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--brand-primary)]" aria-invalid={!!errors.consent} {...register("consent")} />
          <span>{t("consent")}</span>
        </label>
        {error(errors.consent)}
      </div>

      <div ref={attach} className="empty:-mt-5" />

      {formError ? (
        <p role="alert" className="text-14 text-destructive">
          {formError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="self-end bg-primary px-10 py-2.5 text-18 font-bold text-white transition-colors hover:bg-teal-dark disabled:opacity-60 lg:text-25"
      >
        {isSubmitting ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
