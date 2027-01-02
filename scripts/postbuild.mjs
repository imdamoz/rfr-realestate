// Runs after `astro build` on the generated dist/ folder.
//
// 1. Internal links: the page partials link to "about.html", "listings.html#x"
//    and so on. Those URLs 301 to the canonical extensionless URLs (/about,
//    /listings#x), so crawlers counted almost no direct internal links to the
//    canonical pages. Rewrite every href to a site page to its canonical form
//    (index.html -> /). Only static HTML hrefs are touched; canonicals,
//    sitemap and redirects are unchanged.
// 2. Minify /site.css, /site.js and /data.js in place (same file names/URLs).
//    Classic (non-module) scripts: esbuild's transform without a `format`
//    keeps top-level names, so globals such as window.RFR keep working.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { transform } from "esbuild";

const DIST = path.resolve("dist");
const PAGES = ["about", "apartments-for-rent-ras-al-khaimah", "apartments-for-sale-ras-al-khaimah", "al-hamra-village", "al-marjan-island", "areas", "buy-sell-lease", "can-foreigners-buy-property-in-ras-al-khaimah", "downtown-ras-al-khaimah", "golden-visa-property-ras-al-khaimah", "listings", "manta-bay", "market", "mina-al-arab", "off-plan", "ras-al-khaimah-property-investment-guide", "ras-al-khaimah-property-prices", "real-estate-agency-ras-al-khaimah", "services", "villas-for-sale-ras-al-khaimah", "address-residences-al-marjan-island", "nobu-residences-ras-al-khaimah", "jw-marriott-residences-al-marjan-island", "nikki-beach-residences-ras-al-khaimah", "w-residences-al-marjan-island", "costa-mare-al-marjan-island", "sora-beach-residences-ras-al-khaimah", "masa-residence-al-marjan-island", "beachfront-property-ras-al-khaimah", "off-plan-payment-plans-ras-al-khaimah", "property-management-ras-al-khaimah", "how-to-buy-property-in-ras-al-khaimah", "branded-residences-ras-al-khaimah", "rental-yield-ras-al-khaimah", "how-to-sell-property-in-ras-al-khaimah", "property-near-wynn-al-marjan-island", "cheapest-area-to-buy-property-in-ras-al-khaimah", "property-registration-fees-ras-al-khaimah", "real-estate-agency-al-marjan-island", "mortgage-ras-al-khaimah", "ras-al-khaimah-vs-dubai-property", "off-plan-vs-ready-property-ras-al-khaimah", "al-marjan-island-vs-mina-al-arab", "al-marjan-island-vs-al-hamra-village", "al-hamra-village-vs-mina-al-arab", "townhouses-for-sale-ras-al-khaimah", "villas-for-rent-ras-al-khaimah", "townhouses-for-rent-ras-al-khaimah", "how-to-rent-property-in-ras-al-khaimah", "freehold-areas-ras-al-khaimah", "studios-for-sale-ras-al-khaimah", "1-bedroom-apartments-for-sale-ras-al-khaimah", "2-bedroom-apartments-for-sale-ras-al-khaimah", "3-bedroom-apartments-for-sale-ras-al-khaimah", "al-marjan-island-apartments-for-sale", "al-hamra-village-apartments-for-sale", "mina-al-arab-apartments-for-sale", "al-hamra-village-villas-for-sale", "mina-al-arab-villas-for-sale", "downtown-ras-al-khaimah-apartments-for-sale", "al-hamra-village-townhouses-for-sale", "mina-al-arab-townhouses-for-sale", "al-marjan-island-villas-for-sale", "al-marjan-island-apartments-for-rent", "al-hamra-village-apartments-for-rent", "mina-al-arab-apartments-for-rent", "downtown-ras-al-khaimah-apartments-for-rent", "mina-al-arab-villas-for-rent", "2-bedroom-apartments-for-rent-ras-al-khaimah", "mina-al-arab-rental-yield", "1-bedroom-apartments-for-rent-ras-al-khaimah", "al-hamra-village-rental-yield", "al-hamra-village-villas-for-rent", "al-marjan-island-rental-yield", "royal-breeze-al-hamra-village", "family-areas-ras-al-khaimah", "furnished-apartments-for-rent-ras-al-khaimah", "duplex-apartments-for-rent-ras-al-khaimah", "penthouses-for-sale-ras-al-khaimah", "cheapest-area-to-rent-in-ras-al-khaimah", "rent-or-buy-property-in-ras-al-khaimah"];
const pageRe = new RegExp(`href="(?:\\./|/)?(index|${PAGES.join("|")})\\.html(#[^"]*)?"`, "g");

let linkCount = 0;
for (const f of readdirSync(DIST).filter((f) => f.endsWith(".html"))) {
  const file = path.join(DIST, f);
  const html = readFileSync(file, "utf8");
  const out = html.replace(pageRe, (_, page, hash = "") => {
    linkCount++;
    return `href="${page === "index" ? "/" : `/${page}`}${hash}"`;
  });
  if (out !== html) writeFileSync(file, out);
}
console.log(`[postbuild] rewrote ${linkCount} internal links to canonical URLs`);

for (const [name, loader] of [["site.css", "css"], ["site.js", "js"], ["data.js", "js"]]) {
  const file = path.join(DIST, name);
  const src = readFileSync(file, "utf8");
  const { code } = await transform(src, { loader, minify: true, legalComments: "none" });
  writeFileSync(file, code);
  console.log(`[postbuild] minified ${name}: ${src.length} -> ${code.length} bytes`);
}
