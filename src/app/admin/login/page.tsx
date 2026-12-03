import type { Metadata } from "next";
import { Suspense } from "react";
import { Img } from "@/components/site/img";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-teal-dark px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Img src="brand/brinji-logo" alt="Brinji Holding" loading="eager" fetchPriority="high" sizes="200px" className="h-auto w-48" />
        </div>
        <div className="bg-white p-8 shadow-xl">
          <h1 className="text-20 font-bold">Sign in to the dashboard</h1>
          <p className="mt-1 mb-6 text-[0.8125rem] text-gray-text">Use your administrator account.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
