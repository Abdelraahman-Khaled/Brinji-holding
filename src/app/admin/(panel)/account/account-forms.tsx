"use client";

import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, TextField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { changePasswordSchema, profileSchema, type ChangePasswordInput, type ProfileInput } from "@/lib/validations/auth";
import { changePassword, updateProfile } from "@/server/actions/auth";
import type { MediaItem } from "@/components/admin/media-picker";
import { authorProfileSchema, type AuthorProfileInput } from "@/lib/validations/users";
import { saveAuthorProfile } from "@/server/actions/users";
import { AuthorFields } from "../users/user-form";

export function ProfileForm({ defaultValues }: { defaultValues: ProfileInput }) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({ schema: profileSchema, defaultValues, action: updateProfile, onSuccess: () => router.refresh() });
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate>
        <FormSection title="Profile">
          <TextField<ProfileInput> name="name" label="Name" />
          <TextField<ProfileInput> name="email" label="Email (used to sign in)" type="email" />
          <Button type="submit" disabled={pending}>Save profile</Button>
        </FormSection>
      </form>
    </FormProvider>
  );
}

/** Writers: what visitors see on their articles and author page */
export function AuthorProfileForm({ defaultValues, photo }: { defaultValues: AuthorProfileInput; photo: MediaItem | null }) {
  const router = useRouter();
  const { form, submit, pending } = useActionForm({ schema: authorProfileSchema, defaultValues, action: saveAuthorProfile, onSuccess: () => router.refresh() });
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate>
        <FormSection title="Public author profile" description="Shown on your articles and on your author page.">
          <AuthorFields photo={photo} />
          <Button type="submit" disabled={pending}>Save public profile</Button>
        </FormSection>
      </form>
    </FormProvider>
  );
}

export function PasswordForm() {
  const { form, submit, pending } = useActionForm({
    schema: changePasswordSchema,
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    action: changePassword,
    onSuccess: () => form.reset({ currentPassword: "", newPassword: "", confirmPassword: "" }),
  });
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate>
        <FormSection title="Change password" description="At least 10 characters, with letters and numbers.">
          <TextField<ChangePasswordInput> name="currentPassword" label="Current password" type="password" />
          <TextField<ChangePasswordInput> name="newPassword" label="New password" type="password" />
          <TextField<ChangePasswordInput> name="confirmPassword" label="Confirm new password" type="password" />
          <Button type="submit" disabled={pending}>Update password</Button>
        </FormSection>
      </form>
    </FormProvider>
  );
}
