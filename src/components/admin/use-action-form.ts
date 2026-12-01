"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition } from "react";
import { useForm, type DefaultValues, type FieldValues, type Path } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";

type Result<T> = { ok: true; data?: T; message?: string } | { ok: false; error: string; fieldErrors?: Record<string, string> };

/**
 * React Hook Form + the shared Zod schema on the client, then the Server Action
 * (which re-validates with the same schema). Server field errors are mapped back
 * onto the inputs; the outcome is shown as a toast.
 */
export function useActionForm<S extends z.ZodType<FieldValues, FieldValues>, T = unknown>({
  schema,
  defaultValues,
  action,
  onSuccess,
}: {
  schema: S;
  defaultValues: DefaultValues<z.input<S>>;
  action: (values: z.input<S>) => Promise<Result<T>>;
  onSuccess?: (data: T | undefined) => void;
}) {
  const form = useForm<z.input<S>, unknown, z.output<S>>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema as any),
    defaultValues,
    mode: "onBlur",
  });
  const [pending, startTransition] = useTransition();

  const submit = form.handleSubmit(
    (values) =>
      new Promise<void>((resolve) => {
        startTransition(async () => {
          try {
            const res = await action(values as z.input<S>);
            if (res.ok) {
              toast.success(res.message ?? "Saved.");
              form.reset(values as z.input<S>, { keepValues: true });
              onSuccess?.(res.data);
            } else {
              toast.error(res.error);
              for (const [name, message] of Object.entries(res.fieldErrors ?? {})) {
                form.setError(name as Path<z.input<S>>, { message });
              }
            }
          } catch (err) {
            // redirect() from an action surfaces as a thrown NEXT_REDIRECT: let Next handle it
            if (err && typeof err === "object" && "digest" in err && String((err as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw err;
            toast.error("Could not save. Check your connection and try again.");
          } finally {
            resolve();
          }
        });
      }),
    () => toast.error("Please fix the highlighted fields."),
  );

  return { form, submit, pending };
}
