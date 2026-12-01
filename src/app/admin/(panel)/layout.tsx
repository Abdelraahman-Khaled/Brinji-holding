import { Suspense } from "react";
import { AdminMobileNav, AdminSidebar } from "@/components/admin/sidebar";
import { UserMenu } from "@/components/admin/user-menu";
import { requireAdmin } from "@/lib/require-admin";

async function CurrentUser() {
  const user = await requireAdmin();
  return <UserMenu name={user.name} email={user.email} />;
}

/** Authenticated content: the session check runs before any page renders. */
async function Gate({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-56 bg-black/5" />
      <div className="h-64 bg-black/5" />
    </div>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-dvh">
      <Suspense fallback={<div className="hidden w-64 shrink-0 bg-teal-dark lg:block" />}>
        <AdminSidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-black/5 bg-white px-4 lg:px-8">
          <Suspense fallback={<span className="size-5 lg:hidden" />}>
            <AdminMobileNav />
          </Suspense>
          <div className="ms-auto">
            <Suspense fallback={<span className="block size-9 rounded-full bg-black/5" />}>
              <CurrentUser />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 lg:px-8">
          <Suspense fallback={<PageSkeleton />}>
            <Gate>{children}</Gate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
