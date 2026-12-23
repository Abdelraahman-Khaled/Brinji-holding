import { connection } from "next/server";
import { iconHeaders, siteIconPng } from "@/server/site-icon";

/** For browsers and crawlers that ask for /favicon.ico directly: the 48px icon in an .ico container */
export async function GET(req: Request) {
  await connection(); // the icon is chosen in the dashboard
  const png = await siteIconPng(48);
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // one image
  header.writeUInt8(48, 6);
  header.writeUInt8(48, 7);
  header.writeUInt16LE(1, 10); // colour planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(22, 18); // where the PNG starts
  return new Response(new Uint8Array(Buffer.concat([header, png])), { headers: iconHeaders(req, "image/x-icon") });
}
