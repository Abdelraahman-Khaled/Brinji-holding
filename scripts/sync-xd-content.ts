/**
 * One-off: bring existing database content in line with the XD design copy
 * (the seed only creates records, it never updates them). Safe to run more than once.
 *   npx tsx scripts/sync-xd-content.ts
 */
import "dotenv/config";
import pg from "pg";

const OFFICES: Record<string, string> = {
  syria: "Brinji , Adra-Damascus Homs highway - Property 2022\nRif Dimashq | Syria",
  uae: "Office 1605, The One Tower, Sheik Zayed Road Barsha Heights\nDubai | United Arab Emirates",
  turkiye: "Tahtakale Mahallesi, Fırat 1 Caddesi, No: 4, Bahçecitys Sitesi Kat: Zemin, Daire: A13\nIstanbul | Turkey",
};

const PARTNERS: Record<string, string> = {
  mondelez:
    "At Mondelēz International, we’re leading the future of snacking – with iconic brands including Oreo, Ritz, belVita and LU biscuits; Cadbury Dairy Milk, Milka and Toblerone chocolate; and CLIF snack bars. We also offer gum, candy, cheese, powdered beverages, and other local favorites in select markets.",
};

async function main() {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    for (const [country, address] of Object.entries(OFFICES)) {
      const r = await db.query(
        `update "OfficeTranslation" t set address = $1 from "Office" o where t."officeId" = o.id and o.country = $2 and t.locale = 'en'`,
        [address, country],
      );
      console.log(`office ${country}: ${r.rowCount} row(s)`);
    }
    for (const [slug, description] of Object.entries(PARTNERS)) {
      const r = await db.query(
        `update "PartnerTranslation" t set description = $1 from "Partner" p where t."partnerId" = p.id and p.slug = $2 and t.locale = 'en'`,
        [description, slug],
      );
      console.log(`partner ${slug}: ${r.rowCount} row(s)`);
    }
  } finally {
    await db.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
