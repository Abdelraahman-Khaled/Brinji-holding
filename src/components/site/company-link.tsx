import type { ComponentProps } from "react";

/**
 * Companies have no page of their own: they link out to their website (set in the admin).
 * Until a website is added the content renders unlinked, so nothing points to a dead page.
 */
export function CompanyLink({
  website,
  children,
  ...props
}: { website?: string } & Omit<ComponentProps<"a">, "href" | "target" | "rel">) {
  if (!website) return <span {...(props as ComponentProps<"span">)}>{children}</span>;
  return (
    <a href={website} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}
