import { Suspense } from "react";
import { AdminMobileNav, AdminSidebar } from "@/components/admin/sidebar";
import { UserMenu } from "@/components/admin/user-menu";
import { requireUser } from "@/lib/require-admin";

async function Sidebar() {
  return <AdminSidebar role={(await requireUser()).role} />;
}

async function MobileNav() {
  return <AdminMobileNav role={(await requireUser()).role} />;
}

async function CurrentUser() {
  const user = await requireUser();
  return <UserMenu name={user.name} email={user.email} role={user.role} />;
}

/** Authenticated content: the session check runs before any page renders. */
async function Gate({ children }: { children: React.ReactNode }) {
  await requireUser();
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
        <Sidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-black/5 bg-white px-4 lg:px-8">
          <Suspense fallback={<span className="size-5 lg:hidden" />}>
            <MobileNav />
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
