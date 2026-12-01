import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function PageHeader({
  title,
  description,
  back,
  actions,
}: {
  title: string;
  description?: React.ReactNode;
  back?: { href: string; label: string };
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      {back ? (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 text-[0.8125rem] text-gray-text hover:text-primary">
          <ArrowLeft className="size-3.5" aria-hidden /> {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-25 font-bold">{title}</h1>
          {description ? <p className="mt-1 text-[0.875rem] text-gray-text">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-black/15 bg-white px-6 py-16 text-center">
      <p className="font-semibold text-teal-dark">{title}</p>
      {children ? <div className="mt-2 text-[0.875rem] text-gray-text">{children}</div> : null}
    </div>
  );
}
