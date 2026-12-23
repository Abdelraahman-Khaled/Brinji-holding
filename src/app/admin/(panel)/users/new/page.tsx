import type { Metadata } from "next";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { EMPTY_USER } from "@/lib/validations/users";
import { UserForm } from "../user-form";

export const metadata: Metadata = { title: "New account" };

export default async function NewUserPage() {
  await requireUser("admin");
  return (
    <>
      <PageHeader title="New account" back={{ href: "/admin/users", label: "Accounts" }} />
      <UserForm id={null} photo={null} defaultValues={EMPTY_USER} />
    </>
  );
}
