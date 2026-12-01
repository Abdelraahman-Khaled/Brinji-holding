import { notFound } from "next/navigation";
import { connection } from "next/server";

/** Unknown paths under a locale render the localized 404 (with header and footer). */
export default async function CatchAll() {
  // Rendered at request time like the rest of the site (metadata reads the database).
  await connection();
  notFound();
}
