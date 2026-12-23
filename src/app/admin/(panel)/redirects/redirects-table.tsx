"use client";

import { Pencil, Plus, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { FormProvider, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { DeleteButton } from "@/components/admin/controls";
import { SelectField, SwitchField, TextField } from "@/components/admin/fields";
import { useActionForm } from "@/components/admin/use-action-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { destinationAddress, destinationError, forBothLanguages, isExternal, REDIRECT_TYPES, sourceError, sourcePath } from "@/lib/redirect-path";
import { redirectSchema, type RedirectInput } from "@/lib/validations/redirects";
import { deleteRedirect, saveRedirect, toggleRedirect } from "@/server/actions/redirects";
import type { SitePage } from "@/server/site-pages";
import { PagePicker } from "./page-picker";

export interface RedirectRow {
  id: string;
  source: string;
  destination: string;
  statusCode: number;
  enabled: boolean;
  note: string;
}

/** The pages an address covers: itself, or its English and Arabic versions when it has no language */
const covered = (path: string) => (forBothLanguages(path) ? [`/en${path}`, `/ar${path}`] : [path]);

const EMPTY: RedirectInput = { source: "", statusCode: "301", destination: "", enabled: true, note: "" };

export function RedirectsTable({ redirects, pages }: { redirects: RedirectRow[]; pages: SitePage[] }) {
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<RedirectRow | "new" | null>(null);
  const live = useMemo(() => new Set(pages.map((p) => p.path)), [pages]);
  const q = query.trim().toLowerCase();
  const rows = q ? redirects.filter((r) => `${r.source} ${r.destination} ${r.note} ${r.statusCode}`.toLowerCase().includes(q)) : redirects;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input type="search" aria-label="Search redirects" placeholder="Search redirects" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full bg-white sm:w-72" />
        <Button type="button" className="ms-auto" onClick={() => setEditing("new")}>
          <Plus /> New redirect
        </Button>
      </div>
      <div className="overflow-x-auto border border-black/5 bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>From</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>To</TableHead>
              <TableHead>Active</TableHead>
              <TableHead className="text-end">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.id} className="align-top">
                <TableCell className="max-w-80 whitespace-normal">
                  <bdi dir="ltr" className="font-semibold break-all text-teal-dark">
                    {r.source}
                  </bdi>
                  {forBothLanguages(r.source) ? <span className="block text-[0.75rem] text-gray-text">English and Arabic</span> : null}
                  {r.enabled && covered(r.source).some((path) => live.has(path)) ? (
                    <span className="mt-1 flex items-center gap-1 text-[0.75rem] text-amber-800">
                      <TriangleAlert className="size-3.5 shrink-0" aria-hidden /> Hides a page that is on the site
                    </span>
                  ) : null}
                  {r.note ? <span className="mt-1 block text-[0.75rem] text-gray-text">{r.note}</span> : null}
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{REDIRECT_TYPES.find((t) => t.code === String(r.statusCode))?.label ?? r.statusCode}</Badge>
                </TableCell>
                <TableCell className="max-w-80 whitespace-normal">
                  <bdi dir="ltr" className="break-all">
                    {r.destination || "-"}
                  </bdi>
                </TableCell>
                <TableCell>
                  <Toggle row={r} />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" size="icon-sm" aria-label={`Edit ${r.source}`} onClick={() => setEditing(r)}>
                      <Pencil />
                    </Button>
                    <DeleteButton
                      size="icon-sm"
                      action={() => deleteRedirect(r.id)}
                      title="Delete this redirect?"
                      description={`${r.source} will open its own page again, or show “not found” if there is none.`}
                    />
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-gray-text">
                  {q ? `Nothing matches “${query}”.` : "No redirects yet."}
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
      {editing ? <RedirectDialog row={editing === "new" ? null : editing} pages={pages} onClose={() => setEditing(null)} /> : null}
    </>
  );
}

function Toggle({ row }: { row: RedirectRow }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Switch
      checked={row.enabled}
      disabled={pending}
      aria-label={`Redirect ${row.source}`}
      onCheckedChange={(enabled) =>
        start(async () => {
          const res = await toggleRedirect(row.id, enabled);
          if (res.ok) toast.success(res.message);
          else toast.error(res.error);
          router.refresh();
        })
      }
    />
  );
}

function RedirectDialog({ row, pages, onClose }: { row: RedirectRow | null; pages: SitePage[]; onClose: () => void }) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: redirectSchema,
    defaultValues: row ? { ...row, statusCode: String(row.statusCode) as RedirectInput["statusCode"] } : EMPTY,
    action: (values) => saveRedirect(row?.id ?? null, values),
    onSuccess: () => {
      router.refresh();
      onClose();
    },
  });
  const [source, statusCode, destination] = useWatch({ control: form.control, name: ["source", "statusCode", "destination"] });
  const from = sourceError(source) ? null : covered(sourcePath(source));
  const livePage = from ? pages.find((p) => from.includes(p.path)) : undefined;
  const to = destinationError(destination) ? null : destinationAddress(destination);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[90dvh] overflow-y-auto sm:max-w-xl"
        // Escape first closes an open page list, then the dialog
        onEscapeKeyDown={(e) => {
          if (e.target instanceof HTMLElement && e.target.getAttribute("aria-expanded") === "true") e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>{row ? "Edit redirect" : "New redirect"}</DialogTitle>
          <DialogDescription>Works within a few seconds of saving.</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={submit} noValidate className="space-y-5">
            <PagePicker
              name="source"
              label="1. From page"
              placeholder="https://brinji.com/en/news/old-page  or  /news/old-page"
              hint={
                from ? (
                  <>
                    Redirects <bdi dir="ltr" className="break-all text-teal-dark">{from.join("  and  ")}</bdi>
                  </>
                ) : (
                  "Type or paste the link. Full link: only that page. Without the language (/news/old-page): both English and Arabic. You can also search the site's pages."
                )
              }
              pages={pages}
            />
            {livePage ? (
              <p role="status" className="flex items-start gap-2 border-s-[3px] border-amber-500 bg-amber-50 p-3 text-[0.8125rem] text-amber-900">
                <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  “<bdi>{livePage.title}</bdi>” is on the site now. Visitors cannot open it while this redirect is active.
                </span>
              </p>
            ) : null}
            <SelectField<RedirectInput>
              name="statusCode"
              label="2. Redirect type"
              options={REDIRECT_TYPES.map((t) => ({ value: t.code, label: t.label }))}
              hint={REDIRECT_TYPES.find((t) => t.code === statusCode)?.help}
            />
            {statusCode !== "410" ? (
              <PagePicker
                name="destination"
                label="3. To page"
                placeholder="https://…  or  /contact"
                hint={
                  to && !isExternal(to) && forBothLanguages(to)
                    ? "No language in the link: each visitor gets the page in their own language."
                    : "Type or paste the link, or search the site's pages. Links to other sites work too."
                }
                pages={pages}
              />
            ) : null}
            <TextField<RedirectInput> name="note" label="Note (optional)" maxLength={200} strict hint="Only shown here." />
            <SwitchField<RedirectInput> name="enabled" label="Active" />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Saving…" : "Save redirect"}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}
