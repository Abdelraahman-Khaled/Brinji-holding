"use client";

import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";
import { useActionForm } from "@/components/admin/use-action-form";
import { FormSection, TextField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { changePasswordSchema, profileSchema, type ChangePasswordInput, type ProfileInput } from "@/lib/validations/auth";
import { changePassword, updateProfile } from "@/server/actions/auth";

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
