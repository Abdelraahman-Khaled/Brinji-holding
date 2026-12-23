import type { Metadata } from "next";
import { requireUser } from "@/lib/require-admin";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { ROLE_INFO } from "@/lib/roles";
import { byLocale, MEDIA_ITEM, toMediaItem } from "@/server/admin-data";
import { AuthorProfileForm, PasswordForm, ProfileForm } from "./account-forms";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireUser();
  const author =
    user.role === "WRITER"
      ? await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { photoId: true, photo: MEDIA_ITEM, translations: true } })
      : null;
  return (
    <>
      <PageHeader title="Account" description={`Signed in as ${ROLE_INFO[user.role].label}.`} />
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <ProfileForm defaultValues={{ name: user.name, email: user.email }} />
        <PasswordForm />
      </div>
      {author ? (
        <div className="mt-6 max-w-4xl">
          <AuthorProfileForm
            photo={toMediaItem(author.photo)}
            defaultValues={{ photoId: author.photoId ?? "", translations: byLocale(author.translations, ["name", "bio"] as const) }}
          />
        </div>
      ) : null}
    </>
  );
}
