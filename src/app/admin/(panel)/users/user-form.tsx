"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { FormProvider, useFormContext, useWatch } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, LocalizedField, MediaField, SelectField, SwitchField, TextField } from "@/components/admin/fields";
import { DeleteButton, SaveBar } from "@/components/admin/controls";
import type { MediaItem } from "@/components/admin/media-picker";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ROLE_INFO, ROLES } from "@/lib/roles";
import { EMPTY_USER, userSchema, type UserInput } from "@/lib/validations/users";
import { deleteUser, saveUser } from "@/server/actions/users";

const PASSWORD_HINT = "At least 10 characters, with letters and numbers.";

/** What visitors see: the name on articles and the author page */
export function AuthorFields({ photo }: { photo: MediaItem | null }) {
  return (
    <>
      <LocalizedField field="name" label="Name shown on articles" />
      <div className="grid gap-5 md:grid-cols-[14rem_1fr]">
        <MediaField<UserInput> name="photoId" label="Photo (optional)" initial={photo} aspect="aspect-square" />
        <div className="min-w-0">
          <LocalizedField field="bio" label="About the writer" textarea rows={6} maxLength={1200} />
        </div>
      </div>
    </>
  );
}

/** For a writer the account name is the public English name, so it is asked for once */
function useWriterName() {
  const { control, setValue } = useFormContext<UserInput>();
  const role = useWatch({ control, name: "role" });
  const publicName = useWatch({ control, name: "translations.en.name" });
  const isWriter = role === "WRITER";
  useEffect(() => {
    if (isWriter && publicName) setValue("name", publicName);
  }, [isWriter, publicName, setValue]);
  return isWriter;
}

function UserFields({ id, isSelf, photo }: { id: string | null; isSelf: boolean; photo: MediaItem | null }) {
  const isWriter = useWriterName();
  const { control } = useFormContext<UserInput>();
  const role = useWatch({ control, name: "role" });
  return (
    <>
      <FormSection title="Account">
        <SelectField<UserInput> name="role" label="Role" hint={ROLE_INFO[role].help} options={ROLES.map((r) => ({ value: r, label: ROLE_INFO[r].label }))} />
        <div className="grid gap-5 md:grid-cols-2">
          {isWriter ? null : <TextField<UserInput> name="name" label="Name" />}
          <TextField<UserInput> name="email" label="Email (used to sign in)" type="email" dir="ltr" />
          <TextField<UserInput> name="password" label={id ? "New password" : "Password"} type="password" hint={id ? "Leave empty to keep the current password." : PASSWORD_HINT} />
        </div>
        {isSelf ? null : <SwitchField<UserInput> name="active" label="Active" hint="Turn off to block sign-in. A writer's published articles stay on the site." />}
      </FormSection>
      {isWriter ? (
        <FormSection title="Public author profile" description="Shown on the writer's articles and author page.">
          <AuthorFields photo={photo} />
        </FormSection>
      ) : null}
    </>
  );
}

export function UserForm({ id, isSelf = false, defaultValues, photo }: { id: string | null; isSelf?: boolean; defaultValues: UserInput; photo: MediaItem | null }) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({
    schema: userSchema,
    defaultValues,
    action: (values) => saveUser(id, values),
    onSuccess: (data) => {
      form.setValue("password", "");
      if (!id && data?.id) router.replace(`/admin/users/${data.id}`);
      else router.refresh();
    },
  });
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate autoComplete="off" className="space-y-6">
        <UserFields id={id} isSelf={isSelf} photo={photo} />
        <SaveBar pending={pending} dirty={form.formState.isDirty}>
          {id && !isSelf ? (
            <DeleteButton
              action={async () => {
                const res = await deleteUser(id);
                if (res.ok) router.replace("/admin/users");
                return res;
              }}
              title="Delete this account?"
              description="Accounts with articles cannot be deleted: turn off Active instead."
            />
          ) : null}
        </SaveBar>
      </form>
    </FormProvider>
  );
}

/** Creates a writer without leaving the page (used in the article form) */
export function CreateWriterDialog({ onClose, onCreated }: { onClose: () => void; onCreated: (writer: { value: string; label: string }) => void }) {
  const { form, submit, pending } = useActionForm({
    schema: userSchema,
    defaultValues: EMPTY_USER,
    action: (values) => saveUser(null, values),
    onSuccess: (data) => {
      if (data) onCreated({ value: data.id, label: data.label });
      onClose();
    },
  });
  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onClose())}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Create a writer</DialogTitle>
          <DialogDescription>The writer can sign in with this email and is selected as the author of this article.</DialogDescription>
        </DialogHeader>
        <FormProvider {...form}>
          <form onSubmit={submit} noValidate autoComplete="off" className="space-y-5">
            <WriterDialogFields />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
                Cancel
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Creating…" : "Create writer"}
              </Button>
            </DialogFooter>
          </form>
        </FormProvider>
      </DialogContent>
    </Dialog>
  );
}

function WriterDialogFields() {
  useWriterName();
  return (
    <>
      <div className="grid gap-5 md:grid-cols-2">
        <TextField<UserInput> name="email" label="Email (used to sign in)" type="email" dir="ltr" />
        <TextField<UserInput> name="password" label="Password" type="password" hint={PASSWORD_HINT} />
      </div>
      <AuthorFields photo={null} />
    </>
  );
}
