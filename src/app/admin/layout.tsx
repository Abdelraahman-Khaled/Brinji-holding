import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { almarai, redaction } from "../fonts";
import { siteIcons } from "@/lib/seo";
import { cn } from "@/lib/utils";
import "../globals.css";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { default: "Dashboard", template: "%s · Brinji Admin" },
    robots: { index: false, follow: false },
    icons: await siteIcons(),
  };
}

/** Separate root layout for the dashboard (English UI, LTR). */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" dir="ltr" data-scroll-behavior="smooth" className={cn("admin-root", redaction.variable, almarai.variable)}>
      <body className="min-h-dvh antialiased">
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
