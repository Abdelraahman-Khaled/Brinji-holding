import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { byLocale, MEDIA_ITEM, toMediaItem } from "@/server/admin-data";
import { UserForm } from "../user-form";

export const metadata: Metadata = { title: "Edit account" };

export default async function EditUserPage({ params }: PageProps<"/admin/users/[id]">) {
  const admin = await requireUser("admin");
  const { id } = await params;
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, active: true, photoId: true, photo: MEDIA_ITEM, translations: true },
  });
  if (!user) notFound();
  return (
    <>
      <PageHeader title={user.name} description={user.email} back={{ href: "/admin/users", label: "Accounts" }} />
      <UserForm
        id={user.id}
        isSelf={user.id === admin.id}
        photo={toMediaItem(user.photo)}
        defaultValues={{
          name: user.name,
          email: user.email,
          role: user.role,
          active: user.active,
          password: "",
          photoId: user.photoId ?? "",
          translations: byLocale(user.translations, ["name", "bio"] as const),
        }}
      />
    </>
  );
}
