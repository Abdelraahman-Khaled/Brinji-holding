import type { Metadata } from "next";
import { requireAdmin } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { PasswordForm, ProfileForm } from "./account-forms";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireAdmin();
  return (
    <>
      <PageHeader title="Account" description="Your administrator profile and password." />
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <ProfileForm defaultValues={{ name: user.name, email: user.email }} />
        <PasswordForm />
      </div>
    </>
  );
}
