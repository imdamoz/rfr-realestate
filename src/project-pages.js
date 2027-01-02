// One answer page per off-plan project in data.js (R.projects), plus the
// shared project -> page map every other page uses to link them.
//
// Every fact on these pages comes from data.js at build time: the project's
// name, dev, from/fromTxt, plan, handover, mix and note, and the listings in
// R.listings whose `project` is that project. The only other facts are ones
// the site already states for every launch on /off-plan, /al-marjan-island
// and /manta-bay: all nine launches are on Al Marjan Island, the island is a
// designated freehold area, the drive times from the island, and the ICP
// Golden Visa wording from /off-plan. Do not add amenities, floor counts,
// completion percentages, yields, fees, resort opening dates or developer
// claims here: if data.js doesn't say it, leave it out.
//
// Manta Bay keeps its own hand-written page (/manta-bay); it only uses
// compareTable() from here.
import { existsSync } from "node:fs";
import path from "node:path";
import { RFR as R } from "./data.js";

export const SITE = "https://www.rfrrealestate.com";
export const PROJECT_PAGES_PUBLISHED = "2026-11-30";
export const PROJECT_PAGES_MODIFIED = "2026-12-01";

// Project slug in data.js -> clean URL. Every project here is on Al Marjan
// Island (see /off-plan: "all on Al Marjan Island"); the slug's location part
// follows the name buyers search for.
export const PROJECT_PAGES = {
  address: "/address-residences-al-marjan-island",
  nobu: "/nobu-residences-ras-al-khaimah",
  jw: "/jw-marriott-residences-al-marjan-island",
  nikki: "/nikki-beach-residences-ras-al-khaimah",
  w: "/w-residences-al-marjan-island",
  costa: "/costa-mare-al-marjan-island",
  manta: "/manta-bay",
  sora: "/sora-beach-residences-ras-al-khaimah",
  masa: "/masa-residence-al-marjan-island",
};
for (const p of R.projects) if (!PROJECT_PAGES[p.slug]) throw new Error(`project-pages: no page path for project "${p.slug}" in data.js`);
for (const slug of Object.keys(PROJECT_PAGES)) if (!R.projects.some((p) => p.slug === slug)) throw new Error(`project-pages: "${slug}" is not a project in data.js`);

// Page keys (path without the slash) of the generated pages, for the header,
// footer and postbuild. Manta Bay is not generated here.
export const GENERATED = R.projects.filter((p) => p.slug !== "manta");
export const PROJECT_PAGE_KEYS = GENERATED.map((p) => PROJECT_PAGES[p.slug].slice(1));

export const projectHref = (slug) => PROJECT_PAGES[slug];

// Branded residences: data.js has no brand field, so this is the list the
// site already states. /al-marjan-island says "Most of Ras Al Khaimah's
// branded residences are being built here, including Address, Nobu, JW
// Marriott, Nikki Beach and W", each linked to its project page; the brand
// names below are worded exactly as there (the build of
// /branded-residences-ras-al-khaimah checks that). Do not add a project here
// unless the site's own copy calls it branded.
export const BRANDED = { address: "Address", nobu: "Nobu", jw: "JW Marriott", nikki: "Nikki Beach", w: "W" };
export const BRANDED_PATH = "/branded-residences-ras-al-khaimah";
// Project pages that carry three extra FAQs (brand or, for a project the site does not call
// branded, what it is like; unit types; Golden Visa), and the day they were added; it sets
// dateModified on those pages only. Nobu and Address: 30 Dec morning; JW Marriott, W and
// Sora: 30 Dec midday; Nikki Beach: 30 Dec midday follow-up; Costa Mare and Masa Residence:
// 30 Dec evening.
const EXTRA_FAQ_SLUGS = ["nobu", "address", "jw", "w", "sora", "nikki", "costa", "masa"];
const EXTRA_FAQ_LINKED = "2026-12-30";
// Branded project pages that carry a direct answer and three more FAQs (views, branded
// comparison, handover against the other launches), and the day they were added; it sets
// dateModified on those pages only. Nikki Beach: 31 Dec 2026.
const DIRECT_ANSWER_SLUGS = ["nikki"];
const DIRECT_ANSWER_LINKED = "2026-12-31";
// Branded project pages that carry a buyer-goal answer, a buyer-goal table against the other
// branded residences and three more FAQs (who it suits, paying before handover in dirhams,
// off-plan mortgage cap), and the day they were added. Nikki Beach: 1 Jan 2027.
const BUYER_GOAL_SLUGS = ["nikki"];
const BUYER_GOAL_LINKED = "2027-01-01";
// Non-branded project pages that carry an "in one answer" block linking MARJAN_APTS_PATH and two
// more FAQs (against the other island launches; paying before handover on the listed unit), and
// the day they were added. Costa Mare: 1 Jan 2027 evening (the page ChatGPT linked for "Al Marjan
// Island apartments for sale").
const ISLAND_ANSWER_SLUGS = ["costa"];
const ISLAND_ANSWER_LINKED = "2027-01-01";
// 2 Jan 2027: every generated project page's handover block links the renter guides (starting
// rents by area; rent or buy) for buyers who need a home until the keys; it sets dateModified
// on all of them. No fee copy: the "registration fee" guard below still applies.
const RENT_LINKS_LINKED = "2027-01-02";
// Branded project pages that carry a money answer, a by-the-numbers table on the unit RFR lists
// (stage payments, off-plan loan cap, Golden Visa gap; no fees, per the guard below) and two more
// FAQs (what it is; Golden Visa gap), and the day they were added. Nikki Beach: 2 Jan 2027
// (Semrush "nikki beach residences", position 61).
const COST_ANSWER_SLUGS = ["nikki"];
const COST_ANSWER_LINKED = "2027-01-02";
// The Central Bank of the UAE cap on off-plan mortgages, as published on
// /off-plan-vs-ready-property-ras-al-khaimah and /mortgage-ras-al-khaimah.
const OFF_PLAN_LTV = 50;
export const BRANDED_LINKED = "2026-12-02"; // the day the branded project pages started linking BRANDED_PATH
for (const slug of Object.keys(BRANDED)) if (!PROJECT_PAGES[slug]) throw new Error(`project-pages: branded project "${slug}" has no page`);

// Studios: the projects whose data.js unit mix includes studios link the
// studio buying guide, the same way the branded ones link BRANDED_PATH.
export const STUDIOS_PATH = "/studios-for-sale-ras-al-khaimah";
export const STUDIOS_LINKED = "2026-12-22"; // the day the project pages with studios started linking STUDIOS_PATH
export const hasStudios = (p) => /studio/i.test(p.mix);
export const STUDIO_PROJECTS = R.projects.filter(hasStudios);

// 1-bedroom apartments: the projects whose data.js unit mix covers one
// bedroom ("1–4 bed, penthouses", "Studios–3 bed") are compared on the
// 1-bedroom buying guide. bedRange() reads the first segment of the mix and
// returns null if it is not a bedroom range it recognises.
export const ONE_BED_PATH = "/1-bedroom-apartments-for-sale-ras-al-khaimah";
export const bedRange = (p) => {
  const m = String(p.mix).split(",")[0].trim().match(/^(Studios|\d+)–(\d+) bed$/);
  return m ? { min: m[1] === "Studios" ? 0 : Number(m[1]), max: Number(m[2]) } : null;
};
export const hasOneBed = (p) => {
  const r = bedRange(p);
  return !!r && r.min <= 1 && r.max >= 1;
};
export const ONE_BED_PROJECTS = R.projects.filter(hasOneBed);

// 2-bedroom apartments: the projects whose data.js unit mix covers two
// bedrooms ("Studios–2 bed", "1–3 bed, duplexes") are compared on the
// 2-bedroom buying guide. Same bedRange() reading as the 1-bedroom guide.
export const TWO_BED_PATH = "/2-bedroom-apartments-for-sale-ras-al-khaimah";
export const hasTwoBed = (p) => {
  const r = bedRange(p);
  return !!r && r.min <= 2 && r.max >= 2;
};
export const TWO_BED_PROJECTS = R.projects.filter(hasTwoBed);

// 3-bedroom apartments: the projects whose data.js unit mix reaches three
// bedrooms ("Studios–3 bed", "1–4 bed, penthouses") are compared on the
// 3-bedroom buying guide and link it from their own pages. Same bedRange()
// reading as the 1- and 2-bedroom guides.
export const THREE_BED_PATH = "/3-bedroom-apartments-for-sale-ras-al-khaimah";
export const THREE_BED_LINKED = "2026-12-23"; // the day the project pages with 3-bedroom residences started linking THREE_BED_PATH
export const hasThreeBed = (p) => {
  const r = bedRange(p);
  return !!r && r.min <= 3 && r.max >= 3;
};
export const THREE_BED_PROJECTS = R.projects.filter(hasThreeBed);

// Al Marjan Island apartments: every project here is on Al Marjan Island, so
// every generated project page links the island apartment buying guide, which
// compares all of them alongside the apartments RFR lists on the island.
export const MARJAN_APTS_PATH = "/al-marjan-island-apartments-for-sale";
export const MARJAN_APTS_LINKED = "2026-12-23"; // the day the project pages started linking MARJAN_APTS_PATH

// Al Hamra Village apartments: the ready-apartment buying guide for the community next
// to the island, which compares every project here as the nearby off-plan option. The
// generated project pages are all on Al Marjan Island, so they do not link it.
export const HAMRA_APTS_PATH = "/al-hamra-village-apartments-for-sale";
// Mina Al Arab apartments: the ready-apartment buying guide for the lagoon community,
// which compares every project here as the off-plan option on Al Marjan Island.
export const MINA_APTS_PATH = "/mina-al-arab-apartments-for-sale";
// Al Hamra Village villas: the villa and townhouse buying guide for the community next to
// the island, which compares every project here as the (apartment-only) off-plan option.
export const HAMRA_VILLAS_PATH = "/al-hamra-village-villas-for-sale";
// Mina Al Arab villas: the villa buying guide for the lagoon community, which compares
// every project here as the (apartment-only) off-plan option on Al Marjan Island.
export const MINA_VILLAS_PATH = "/mina-al-arab-villas-for-sale";
// Al Hamra Village townhouses: the townhouse buying guide for the community next to the
// island (one published townhouse-and-villa range, no townhouse-only price), which
// compares every project here as the (apartment-only, no townhouse) off-plan option.
export const HAMRA_TOWNHOUSES_PATH = "/al-hamra-village-townhouses-for-sale";
// Mina Al Arab townhouses: the townhouse buying guide for the lagoon community (a
// published villa range in a community whose homes include townhouses, no townhouse-only
// price), which compares every project here as the (apartment-only, no townhouse)
// off-plan option on Al Marjan Island.
export const MINA_TOWNHOUSES_PATH = "/mina-al-arab-townhouses-for-sale";
// Al Marjan Island villas: the villa buying guide for the island itself (no published
// villa benchmark there; its villa-type homes are the sky villas and penthouses in the
// off-plan towers here), which compares every project here and points to the standalone
// villas in Al Hamra Village and Mina Al Arab.
export const MARJAN_VILLAS_PATH = "/al-marjan-island-villas-for-sale";
// Al Marjan Island apartments for rent: the renter & landlord guide for the island itself
// (published 1-bed and 2-bed rent lines, no studio rent benchmark), which shows the
// apartments RFR lets on the island and treats every project here as for sale off-plan,
// not as a rental.
export const MARJAN_RENT_APTS_PATH = "/al-marjan-island-apartments-for-rent";
// Al Hamra Village apartments for rent: the renter & landlord guide for Al Hamra Village
// (published 1-bed apartment and 3-bed villa rent lines, no 2-bed apartment or studio rent
// benchmark), which shows the apartment RFR lets there and the homes it lets elsewhere,
// each as what it is.
export const HAMRA_RENT_APTS_PATH = "/al-hamra-village-apartments-for-rent";
// Mina Al Arab apartments for rent: the renter & landlord guide for Mina Al Arab (published
// 2-bed apartment and 3-bed villa rent lines, no 1-bed or studio rent benchmark), which says
// plainly that RFR lets no apartment there now and shows the homes it lets, each as what it is.
export const MINA_RENT_APTS_PATH = "/mina-al-arab-apartments-for-rent";
// Downtown RAK apartments for rent: the renter & landlord guide for the working city (one
// published 2-bed rent line, no 1-bed or studio rent benchmark), which shows the apartment
// RFR lets there with its status and the homes it lets elsewhere, each as what it is.
export const DOWNTOWN_RENT_APTS_PATH = "/downtown-ras-al-khaimah-apartments-for-rent";
// Mina Al Arab villas for rent: the villa renter & landlord guide for the lagoon community
// (one published 3-bed villa rent line, no other villa size or townhouse rent benchmark),
// which shows the villa RFR lets on the Mina Al Arab side of the city, compares Al Hamra
// Village's published 3-bed villa line and shows the homes it lets elsewhere as what they are.
export const MINA_RENT_VILLAS_PATH = "/mina-al-arab-villas-for-rent";
// 2-bedroom apartments for rent: the size-led (2 BHK) renter & landlord guide across the
// four areas RFR covers (published 2-bed rent lines for Al Marjan Island, Mina Al Arab and
// Downtown RAK, none for Al Hamra Village), which shows the two-bedroom homes RFR lets
// with their exact status and links each community rental guide.
export const TWO_BED_RENT_PATH = "/2-bedroom-apartments-for-rent-ras-al-khaimah";
// 1-bedroom apartments for rent: the size-led (1 BHK) renter & landlord guide across the
// four areas RFR covers (published 1-bed rent lines for Al Hamra Village and Al Marjan
// Island, none for Mina Al Arab or Downtown RAK, no studio line anywhere), which shows the
// one-bedroom homes RFR lets with their exact status and links each community rental guide.
export const ONE_BED_RENT_PATH = "/1-bedroom-apartments-for-rent-ras-al-khaimah";
// Mina Al Arab rental yield: the area-led investor guide (published 29 Dec 2026) with the
// one area-wide gross yield RFR publishes for Mina Al Arab (no per-type yield), the
// apartment and villa prices and rent lines behind it, the comparison with the other three
// areas, gross vs net with the published costs and a buy-to-let checklist.
export const MINA_YIELD_PATH = "/mina-al-arab-rental-yield";
// Al Hamra Village rental yield: the area-led investor guide (published 30 Dec 2026) with
// the one area-wide gross yield RFR publishes for Al Hamra Village (no per-type yield), the
// apartment and townhouse-and-villa prices and rent lines behind it, the comparison with
// the other three areas, gross vs net with the published costs and a buy-to-let checklist.
export const HAMRA_YIELD_PATH = "/al-hamra-village-rental-yield";
// Al Marjan Island rental yield: the island-led investor guide (published 31 Dec 2026) with
// the one area-wide gross yield RFR publishes for Al Marjan Island (no per-size or
// branded-only yield), the studio entry price, the branded 1–2 bed range and the 1-bed and
// 2-bed rent lines behind it, the rentals and off-plan launches listed there, the comparison
// with the other three areas, gross vs net with the published costs and a buy-to-let checklist.
export const MARJAN_YIELD_PATH = "/al-marjan-island-rental-yield";
// Al Hamra Village villas for rent: the villa renter & landlord guide for Al Hamra Village
// (published 30 Dec 2026; one published 3-bed villa rent line, no other villa size or
// townhouse rent benchmark), which says plainly that RFR lets no villa there now, shows the
// home it lets there (an apartment) and the nearest villa it lets as what they are, and
// compares Mina Al Arab's published 3-bed villa line.
export const HAMRA_RENT_VILLAS_PATH = "/al-hamra-village-villas-for-rent";
// Royal Breeze, Al Hamra Village: the building guide (published 31 Dec 2026) for "royal breeze
// 3" and "Royal Breeze Al Hamra". Not an off-plan project in data.js, so it is not generated
// here: every unit size and feature on it is quoted from the developer's own brochure, and RFR
// publishes no price, rent, yield, service charge or building count for Royal Breeze.
export const ROYAL_BREEZE_PATH = "/royal-breeze-al-hamra-village";
export const ROYAL_BREEZE_BROCHURE = "https://alhamra.ae/media/yndc35r2/royal-breeze-brochure.pdf";
// Family areas in Ras Al Khaimah: the family relocation guide (published 31 Dec 2026) for
// "best areas for families in Ras Al Khaimah". Not generated here: it restates only what the
// area guides and data.js already publish (who each area suits, schools nearby, RAK Academy
// about 10 minutes from Mina Al Arab, prices, rent lines, travel times). RFR publishes no list
// of schools, school fees, distances to named schools or safety rankings: do not add them.
export const FAMILY_AREAS_PATH = "/family-areas-ras-al-khaimah";
// Furnished apartments for rent in Ras Al Khaimah: the renter guide (published 1 Jan 2027)
// for "furnished apartments for rent in Ras Al Khaimah" and "furnished vs unfurnished". Not
// generated here: every home, rent, furnishing and status is rendered from data.js listings[]
// on the page itself. RFR publishes no furnished premium and no furnished/unfurnished split of
// its area rent lines: do not add them.
export const FURNISHED_RENT_PATH = "/furnished-apartments-for-rent-ras-al-khaimah";
// Duplex apartments for rent in Ras Al Khaimah: the renter guide (published 1 Jan 2027) for
// "duplex apartments for rent in Ras Al Khaimah", "duplex for rent Ras Al Khaimah" and "two
// bedroom duplex rental". Not generated here: every duplex, rent, size, view and status is
// rendered from data.js listings[] (type "Duplex apartment") on the page itself. RFR publishes
// no duplex rent line and no duplex premium: do not add them.
export const DUPLEX_RENT_PATH = "/duplex-apartments-for-rent-ras-al-khaimah";
// Penthouses for sale in Ras Al Khaimah: the buyer guide (published 1 Jan 2027) for "penthouse
// apartments for sale Ras Al Khaimah", "penthouses for sale in Ras Al Khaimah" and "Al Marjan Island
// penthouse for sale". Not generated here: every launch with penthouses is rendered from data.js
// projects[] (mix) on the page itself; Royal Breeze sizes are checked against its page. RFR publishes
// no penthouse price, rent or yield: do not add them.
export const PENTHOUSES_PATH = "/penthouses-for-sale-ras-al-khaimah";
// Cheapest area to rent in Ras Al Khaimah: the renter guide (published 2 Jan 2027) for "cheapest
// area to rent in Ras Al Khaimah", "cheap apartments for rent in Ras Al Khaimah" and "affordable
// rent Ras Al Khaimah". Not generated here: every rent line is parsed from data.js areas[].rent and
// every rental rendered from data.js listings[] on the page itself. Written instead of a studio
// rental guide because RFR lets no studio and publishes no studio rent line: do not add one.
export const CHEAPEST_RENT_PATH = "/cheapest-area-to-rent-in-ras-al-khaimah";
// Rent or buy in Ras Al Khaimah: the renter and buyer guide (published 2 Jan 2027) for "rent or buy
// in Ras Al Khaimah", "renting vs buying property in Ras Al Khaimah" and "is it better to rent or
// buy in RAK". Not generated here: area lines and every home are rendered from data.js on the page
// itself. Written instead of a 3-bedroom-apartments-for-rent guide because RFR lets no 3-bedroom
// apartment and publishes no 3-bedroom apartment rent line: do not add one.
export const RENT_OR_BUY_PATH = "/rent-or-buy-property-in-ras-al-khaimah";
// Downtown RAK apartments: the apartment buying guide for the working city, the fourth
// community in the apartment buyer guide matrix, which compares every project here as
// the nearby off-plan option on Al Marjan Island.
export const DOWNTOWN_APTS_PATH = "/downtown-ras-al-khaimah-apartments-for-sale";

const AREA ="Al Marjan Island";
const P = R.projects;
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const aed = (n) => "AED " + Number(n).toLocaleString("en-US");
const price = (n, txt) => `<span class="price" data-aed="${n}">${esc(txt ?? aed(n))}</span>`;
const wa = (t) => "https://wa.me/971585015885?text=" + encodeURIComponent(t);
const planOf = (p) => p.plan.replace(/\s*\/\s*/, "/");
const listNames = (arr) => (arr.length < 2 ? arr.join("") : `${arr.slice(0, -1).join(", ")} and ${arr[arr.length - 1]}`);
const an = (w) => (/^(8|11|18)/.test(w) || /^[aeiou]/i.test(w) ? "an" : "a");
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const ORD = ["", "lowest", "second-lowest", "third-lowest", "fourth-lowest", "fifth-lowest", "sixth-lowest", "seventh-lowest", "eighth-lowest", "ninth-lowest"];
const nine = NUM[P.length] || String(P.length);
if (P.length !== 9) throw new Error(`project-pages: expected 9 projects in data.js, got ${P.length}; check the copy ("nine launches")`);

// "1–4 bed, penthouses" -> "1–4 bed homes and penthouses";
// "Studios–3 bed" -> "studios to 3-bed homes".
export function mixPhrase(mix) {
  const [base, ...extras] = mix.split(/,\s*/);
  let m;
  let out;
  if ((m = base.match(/^Studios–(\d) bed$/))) out = `studios to ${m[1]}-bed homes`;
  else if ((m = base.match(/^(\d)–(\d) bed$/))) out = `${m[1]}&ndash;${m[2]} bed homes`;
  else throw new Error(`project-pages: unexpected unit mix "${mix}" in data.js`);
  return extras.length ? `${out} and ${listNames(extras)}` : out;
}
const mixCell = (mix) => esc(mix).replace(/–/g, "&ndash;");

// Handover as a sortable quarter: "Q4 2026" -> 20264, "Dec 2027" -> 20274.
const MONTH_Q = { Jan: 1, Feb: 1, Mar: 1, Apr: 2, May: 2, Jun: 2, Jul: 3, Aug: 3, Sep: 3, Oct: 4, Nov: 4, Dec: 4 };
function quarter(h) {
  let m;
  if ((m = h.match(/^Q([1-4]) (\d{4})$/))) return Number(m[2]) * 10 + Number(m[1]);
  if ((m = h.match(/^([A-Z][a-z]{2}) (\d{4})$/)) && MONTH_Q[m[1]]) return Number(m[2]) * 10 + MONTH_Q[m[1]];
  throw new Error(`project-pages: unexpected handover "${h}" in data.js`);
}

const imageExists = (slug) => existsSync(path.join(process.cwd(), "public/media/projects", `${slug}.jpg`));
const nameLink = (p, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${PROJECT_PAGES[p.slug]}">${esc(p.name)}</a>`;

// Comparison table of every project, each name linking its page. The row for
// `current` (if given) is not linked and is marked as this page.
export function compareTable(current) {
  const rows = P.map((p) => {
    const cell = p.slug === current ? `<b aria-current="page">${esc(p.name)}</b>` : nameLink(p);
    return `              <tr><th scope="row">${cell}</th><td>${esc(p.dev)}</td><td>${mixCell(p.mix)}</td><td>${price(p.from, p.fromTxt)}</td><td>${planOf(p)}</td><td>${esc(p.handover)}</td></tr>`;
  }).join("\n");
  return `          <div class="ans-scroll">
          <table class="ans-table">
            <thead><tr><th scope="col">Project</th><th scope="col">Developer</th><th scope="col">Unit mix</th><th scope="col">From</th><th scope="col">Payment plan</th><th scope="col">Handover</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
          </div>`;
}

const sizeTxt = (l) => [l.beds ? `${l.beds} bed` : "Studio", l.baths ? `${l.baths} bath` : null, l.sqft ? `${Number(l.sqft).toLocaleString("en-US")} sq ft` : null].filter(Boolean).join(" &middot; ");
const lcFirst = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const faqItem = (q, a) => `        <details><summary>${q}<span class="pm" aria-hidden="true"></span></summary><p>${a}</p></details>`;

// Organization + WebSite nodes: identical to every other page (/manta-bay).
export const ORG_WEBSITE = [{"@type":["RealEstateAgent","LocalBusiness","Organization"],"@id":"https://www.rfrrealestate.com/#business","name":"RFR Real Estate & Advisory FZ-LLC","legalName":"RFR Real Estate & Advisory FZ-LLC","slogan":"Wherever you call home.","alternateName":["RFR","RFR Real Estate","RFR Real Estate & Advisory"],"url":"https://www.rfrrealestate.com/","logo":"https://www.rfrrealestate.com/media/rfr-logo-gold.webp","image":"https://www.rfrrealestate.com/media/rfr-logo-gold.webp","email":"info@rfrrealestate.com","telephone":"+971585015885","address":{"@type":"PostalAddress","addressLocality":"Ras Al Khaimah","addressRegion":"Ras Al Khaimah","addressCountry":"AE"},"areaServed":[{"@type":"AdministrativeArea","name":"Ras Al Khaimah"},{"@type":"Place","name":"Al Marjan Island"},{"@type":"Place","name":"Mina Al Arab"},{"@type":"Place","name":"Al Hamra Village"},{"@type":"Place","name":"Downtown Ras Al Khaimah"}],"openingHoursSpecification":[{"@type":"OpeningHoursSpecification","dayOfWeek":["Monday","Tuesday","Wednesday","Thursday","Friday"],"opens":"09:00","closes":"18:00"},{"@type":"OpeningHoursSpecification","dayOfWeek":"Saturday","opens":"10:00","closes":"16:00"}],"priceRange":"AED 65,000/yr - AED 4,060,000","currenciesAccepted":"AED","knowsAbout":["Ras Al Khaimah real estate","Al Marjan Island","Off-plan property","Property management","UAE Golden Visa property investment"],"description":"RFR Real Estate & Advisory FZ-LLC is a licensed real estate brokerage and advisory firm in Ras Al Khaimah, UAE. It works only in Ras Al Khaimah: Al Marjan Island, Mina Al Arab, Al Hamra Village and Downtown RAK.","disambiguatingDescription":"RFR Real Estate & Advisory is a real estate agency in Ras Al Khaimah, UAE, at rfrrealestate.com. It is not connected to similarly named companies such as those at rfr.com, rfrre.com or rfrproperty.com. It is not RFR Holding, the New York real estate company.","sameAs":["https://www.propertyfinder.ae/en/broker/rfr-real-estate-v2-13173-13173"]},{"@type":"WebSite","@id":"https://www.rfrrealestate.com/#website","name":"RFR Real Estate","alternateName":["RFR Real Estate & Advisory","RFR Real Estate & Advisory FZ-LLC","RFR","rfrrealestate.com"],"url":"https://www.rfrrealestate.com/","publisher":{"@id":"https://www.rfrrealestate.com/#business"},"inLanguage":"en"}];

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

export function titleFor(p) {
  const candidates = [
    `${p.name} Ras Al Khaimah: Prices, Payment Plan, Handover | RFR`,
    `${p.name} RAK: Prices, Payment Plan, Handover | RFR`,
  ];
  const t = candidates.find((c) => c.length <= 65);
  if (!t) throw new Error(`project-pages: no title of 65 characters or fewer for ${p.slug}`);
  return t;
}

export function descriptionFor(p) {
  const plain = mixPhrase(p.mix).replace(/&ndash;/g, "–");
  const candidates = [
    `${p.name}, Ras Al Khaimah: off-plan ${plain} by ${p.dev} on Al Marjan Island, from ${p.fromTxt}, ${planOf(p)} payment plan, handover ${p.handover}.`,
    `${p.name}, Ras Al Khaimah: off-plan ${plain} by ${p.dev} on Al Marjan Island, from ${p.fromTxt}, ${planOf(p)} plan, handover ${p.handover}.`,
    `${p.name}, Ras Al Khaimah: off-plan ${p.mix} by ${p.dev} on Al Marjan Island, from ${p.fromTxt}, ${planOf(p)} payment plan, handover ${p.handover}.`,
  ];
  const d = candidates.find((c) => c.length <= 160);
  if (!d) throw new Error(`project-pages: no description of 160 characters or fewer for ${p.slug}`);
  return d;
}

export function buildProjectPage(slug) {
  const p = P.find((x) => x.slug === slug);
  if (!p) throw new Error(`project-pages: no project "${slug}" in data.js`);
  for (const k of ["name", "dev", "from", "fromTxt", "handover", "plan", "mix", "note", "alt"])
    if (p[k] == null || p[k] === "") throw new Error(`project-pages: project ${slug} has no ${k} in data.js`);
  if (!imageExists(slug)) throw new Error(`project-pages: no render public/media/projects/${slug}.jpg`);

  const PATH = PROJECT_PAGES[slug];
  const PAGE = `${SITE}${PATH}`;
  const IMG = `media/projects/${slug}.jpg`;
  const name = esc(p.name);
  const nm = p.name;
  const plan = planOf(p);
  const isBranded = Boolean(BRANDED[slug]);
  const offersStudios = hasStudios(p);
  const offersThreeBed = hasThreeBed(p);
  // Every generated page links MARJAN_APTS_PATH (all launches are on the island),
  // the most recent of the guide links, so it sets dateModified for all of them.
  const hasExtraFaqs = EXTRA_FAQ_SLUGS.includes(slug);
  const MODIFIED = [MARJAN_APTS_LINKED, offersThreeBed ? THREE_BED_LINKED : offersStudios ? STUDIOS_LINKED : isBranded ? BRANDED_LINKED : PROJECT_PAGES_MODIFIED, ...(hasExtraFaqs ? [EXTRA_FAQ_LINKED] : []), ...(DIRECT_ANSWER_SLUGS.includes(slug) ? [DIRECT_ANSWER_LINKED] : []), ...(BUYER_GOAL_SLUGS.includes(slug) ? [BUYER_GOAL_LINKED] : []), ...(ISLAND_ANSWER_SLUGS.includes(slug) ? [ISLAND_ANSWER_LINKED] : []), RENT_LINKS_LINKED, ...(COST_ANSWER_SLUGS.includes(slug) ? [COST_ANSWER_LINKED] : [])].sort().at(-1);
  const marjanAptsPara = `          <p>${name} is one of the ${nine} off-plan launches on ${AREA} that we compare, alongside every apartment we list for sale and to rent on the island: <a href="${MARJAN_APTS_PATH}">${AREA} apartments for sale</a>.</p>\n`;
  const threeBedCount = THREE_BED_PROJECTS.length;
  const threeBedPara = offersThreeBed
    ? `          <p>${name} is ${threeBedCount > 1 ? `one of the ${NUM[threeBedCount] || threeBedCount} off-plan launches in our book that offer 3-bedroom residences` : "the one off-plan launch in our book that offers 3-bedroom residences"}. Compare their starting prices, plans and handovers side by side: <a href="${THREE_BED_PATH}">3-bedroom apartments for sale in Ras Al Khaimah</a>.</p>\n`
    : "";
  const studioCount = STUDIO_PROJECTS.length;
  const studiosPara = offersStudios
    ? `          <p>${name} is ${studioCount > 1 ? `one of the ${NUM[studioCount] || studioCount} off-plan launches in our book that offer studios` : "the one off-plan launch in our book that offers studios"}. Compare their starting prices, plans and handovers side by side: <a href="${STUDIOS_PATH}">studios for sale in Ras Al Khaimah</a>.</p>\n`
    : "";
  const brandedCount = Object.keys(BRANDED).length;
  const brandedPara = isBranded
    ? `          <p>${name} is one of the ${NUM[brandedCount] || brandedCount} branded residences RFR lists in Ras Al Khaimah, all on ${AREA}. Compare their brands, prices, plans and handovers side by side: <a href="${BRANDED_PATH}">branded residences in Ras Al Khaimah</a>.</p>\n`
    : "";
  const [during, after] = plan.split("/").map(Number);
  if (!(during + after === 100)) throw new Error(`project-pages: plan "${p.plan}" for ${slug} does not add up to 100`);
  const fromSpan = price(p.from, p.fromTxt);
  const mix = mixPhrase(p.mix);
  const units = R.listings.filter((l) => l.project === slug);
  for (const l of units) {
    if (l.area !== "al-marjan-island") throw new Error(`project-pages: listing ${l.slug} for ${slug} is not on Al Marjan Island`);
    if (l.price == null) throw new Error(`project-pages: listing ${l.slug} has no price; update the units copy`);
  }

  // Ranks and comparisons, all from data.js.
  const rank = P.filter((x) => x.from < p.from).length + 1;
  const samePrice = P.filter((x) => x.slug !== slug && x.from === p.from);
  const isTop = !P.some((x) => x.from > p.from);
  const priceRank = `${samePrice.length ? "the joint " : "the "}${isTop ? "highest" : ORD[rank]} starting price of the ${nine} launches RFR lists${samePrice.length ? `, level with ${listNames(samePrice.map((x) => nameLink(x)))}` : ""}`;
  const plans = [...new Set(P.map(planOf))].sort((a, b) => Number(a.split("/")[0]) - Number(b.split("/")[0]));
  const planRange = `${plans[0]} to ${plans[plans.length - 1]}`;
  const samePlan = P.filter((x) => x.slug !== slug && planOf(x) === plan);
  const planCompare = plan === plans[0]
    ? `the smallest share before handover`
    : plan === plans[plans.length - 1]
      ? `the largest share before handover`
      : null;
  const q = quarter(p.handover);
  const earlier = P.filter((x) => quarter(x.handover) < q).length;
  const sameQ = P.filter((x) => x.slug !== slug && quarter(x.handover) === q);
  const minQ = Math.min(...P.map((x) => quarter(x.handover)));
  const maxQ = Math.max(...P.map((x) => quarter(x.handover)));
  const handoverRank = q === minQ
    ? `the earliest handover in our current off-plan book`
    : q === maxQ
      ? `the latest handover in our current off-plan book`
      : `${NUM[earlier] || earlier} of the ${nine} launches we list ${earlier === 1 ? "hands" : "hand"} over earlier`;
  const sameDev = P.filter((x) => x.slug !== slug && x.dev === p.dev);
  const gv = p.from >= 2000000
    ? `At ${esc(p.fromTxt)}, even the starting price is at least that total; confirm the value of the exact unit before you rely on it.`
    : `At ${esc(p.fromTxt)}, the starting price is below that total, so one entry-level unit on its own would not reach it.`;

  const H1_TEXT = `${nm}, Ras Al Khaimah`;
  const shortAnswer = `${name} is an off-plan project of ${mix} by ${esc(p.dev)} on <a href="/al-marjan-island">${AREA}</a> in Ras Al Khaimah, UAE, from ${fromSpan} with ${an(plan)} ${plan} payment plan and ${esc(p.handover)} handover. It is one of the ${nine} <a href="/off-plan">off-plan projects in Ras Al Khaimah</a> that RFR Real Estate lists, all on the island, about 55 minutes from Dubai airport (DXB).`;

  const unitRow = units.length
    ? `              <tr><th scope="row">${units.length === 1 ? "Unit RFR lists" : "Units RFR lists"}</th><td>${units.map((l) => `${esc(l.title)}: ${sizeTxt(l)}, ${esc(lcFirst(l.furnishing))}, ${esc(lcFirst(l.view))} view, at ${price(l.price)}`).join("<br>")}</td></tr>\n`
    : "";

  const unitSection = units.length
    ? `        <div class="ans ans-wide" id="units-available">
          <h2>Units available through RFR at ${name}</h2>
${units.map((l) => `          <p>${esc(l.title)}: ${sizeTxt(l)}, ${esc(lcFirst(l.furnishing))}, ${esc(lcFirst(l.view))} view, at ${price(l.price)} on ${an(planOf(l))} ${planOf(l)} plan with handover in ${esc(l.handover)}. ${esc(l.desc)} <a href="listings.html#${esc(l.slug)}">See the listing</a>.</p>`).join("\n")}
          <p>Availability changes quickly on a launch, so <a href="#contact">ask us what&rsquo;s left</a> and we&rsquo;ll send current floor plans and unit-level prices.</p>
        </div>
`
    : "";

  const unitCards = units.map((l) => `        <article class="pcard rv" id="${esc(l.slug)}">
          <figure class="media zoom"><img src="${esc(l.imgs[0])}" alt="${esc(l.title)}, ${AREA}" loading="lazy"><span class="ltag">${esc(l.status)}</span></figure>
          <div class="pcard-body">
            <div class="pcard-top"><span class="op-n">Listing</span></div>
            <h3>${esc(l.title)}</h3>
            <p class="op-dev">Off-plan &middot; ${AREA}</p>
            <p class="pnote">${esc(l.desc)}</p>
            <dl>
              <dt>Price</dt><dd>${price(l.price)}</dd>
              <dt>Size</dt><dd>${sizeTxt(l)}</dd>
              <dt>Fit-out</dt><dd>${esc(l.furnishing)} &middot; ${esc(l.view)} view</dd>
            </dl>
            <div class="pcard-foot">
              <a class="tlink" href="listings.html#${esc(l.slug)}"><span class="roll">See the listing</span></a>
              <a class="tlink" href="${wa(`Hello RFR, is the ${lcFirst(l.title)} still available?`)}" target="_blank" rel="noopener"><span class="roll">Ask about it &#8599;</span></a>
            </div>
          </div>
        </article>`).join("\n");

  const num2 = String(P.indexOf(p) + 1).padStart(2, "0");
  const brochure = wa(`Hello RFR, please send me the brochure for ${nm}.`);
  const avail = wa(`Hello RFR, what is still available at ${nm}?`);

  const faq = [
    [`Where is ${name}?`, `On <a class="ulink" href="/al-marjan-island">${AREA}</a> in Ras Al Khaimah, a group of four man-made islands off the Al Hamra coast. It is in Ras Al Khaimah, not Dubai; Dubai airport (DXB) is about 55 minutes from the island.`],
    [`Who is the developer of ${name}?`, `${esc(p.dev)}. ${name} is one of ${nine} off-plan launches on ${AREA} that RFR Real Estate currently lists; how we work as a <a class="ulink" href="/real-estate-agency-al-marjan-island">real estate agency on Al Marjan Island</a>.`],
    [`How much does ${name} cost?`, `Starting prices are from ${esc(p.fromTxt)}, ${priceRank.replace(/<[^>]+>/g, "")}.${units.length ? ` ${units.map((l) => `The ${esc(lcFirst(l.title))} we currently list is ${aed(l.price)}.`).join(" ")}` : ""} Floor, view and payment plan move the final figure; we send exact unit-level pricing on request.`],
    [`What is the ${name} payment plan and handover date?`, `The payment plan is ${plan}: ${during}% is paid during construction and ${after}% on or after handover. Handover is ${esc(p.handover)}.`],
    [`Can foreigners buy at ${name}?`, `Yes. ${AREA} is freehold, so foreign buyers can own off-plan units there outright.`],
  ];
  // 30 Dec 2026: three more grounded FAQs on the pages in EXTRA_FAQ_SLUGS only (brand, or
  // for a project not in BRANDED "what is it like" from its data.js note; unit types; Golden
  // Visa), every fact read from data.js and BRANDED.
  if (hasExtraFaqs) {
    const GV_TOTAL = 2000000;
    faq.push(
      isBranded
        ? [`Is ${name} a branded residence?`, `Yes. ${name} is one of the ${NUM[brandedCount] || brandedCount} branded residences RFR Real Estate lists in Ras Al Khaimah, all on ${AREA}, under the ${esc(BRANDED[slug])} brand. As we describe it: ${esc(p.note)} The branded launches side by side: <a class="ulink" href="${BRANDED_PATH}">branded residences in Ras Al Khaimah</a>.`]
        // Not branded on the site's own copy (BRANDED): describe it from data.js only.
        : [`What is ${name} like?`, `${name} is an off-plan project by ${esc(p.dev)} on ${AREA}, Ras Al Khaimah. As RFR Real Estate describes it: ${esc(p.note)} It is not one of the ${NUM[brandedCount] || brandedCount} branded residences we list; those are compared side by side on <a class="ulink" href="${BRANDED_PATH}">branded residences in Ras Al Khaimah</a>.`],
      [`What unit types are available at ${name}?`, `${name} offers ${mix}, from ${esc(p.fromTxt)}. ${units.length ? `The ${units.length === 1 ? "unit" : "units"} RFR Real Estate lists there now: ${units.map((l) => `${esc(lcFirst(l.title))}, ${sizeTxt(l)}, ${esc(lcFirst(l.furnishing))}, ${esc(lcFirst(l.view))} view, at ${aed(l.price)}`).join("; ")}.` : `RFR Real Estate does not list an individual ${name} unit on its public catalogue right now.`} Availability changes quickly on a launch, so ask us what&rsquo;s left and we&rsquo;ll send current floor plans and unit-level prices.`],
      [`Does ${name} qualify for a UAE Golden Visa?`, `${p.from >= GV_TOTAL ? `It can: ${name} starts from ${esc(p.fromTxt)}, at or above the AED 2,000,000 total that ICP sets for real estate investors.` : `Not on one entry-level unit alone: ${name} starts from ${esc(p.fromTxt)}, below the AED 2,000,000 total that ICP sets for real estate investors.`} ICP counts off-plan units with a total value of at least AED 2,000,000, bought from an approved local real estate company. ${gv} RFR Real Estate does not issue visas. Details: <a class="ulink" href="/golden-visa-property-ras-al-khaimah">Golden Visa through property in Ras Al Khaimah</a>.`],
    );
    if (faq.length !== 8) throw new Error(`project-pages: ${slug} expected 8 FAQs`);
    if (new Set(faq.map(([q]) => q)).size !== faq.length) throw new Error(`project-pages: ${slug} has a duplicate FAQ question`);
  }
  // 31 Dec 2026: a direct answer and three more FAQs on the pages in DIRECT_ANSWER_SLUGS only
  // (views, the branded comparison, handover against the other launches), every fact read
  // from data.js, BRANDED and the ranks above.
  let directAnswerHtml = "";
  if (DIRECT_ANSWER_SLUGS.includes(slug)) {
    if (!isBranded) throw new Error(`project-pages: ${slug} is in DIRECT_ANSWER_SLUGS but is not branded; re-write the branded comparison`);
    const brandedP = P.filter((x) => BRANDED[x.slug]).sort((a, b) => a.from - b.from);
    const bRank = brandedP.findIndex((x) => x.slug === slug) + 1;
    const bSame = brandedP.filter((x) => x.slug !== slug && x.from === p.from);
    const bTop = !brandedP.some((x) => x.from > p.from);
    const bRankTxt = `${bSame.length ? "the joint " : "the "}${bTop ? "highest" : ORD[bRank]} starting price of the ${NUM[brandedCount] || brandedCount} branded residences RFR lists`;
    const bOthers = brandedP.filter((x) => x.slug !== slug).map((x) => `${nameLink(x, "ulink")} (from ${esc(x.fromTxt)}, ${esc(x.handover)})`);
    const viewUnits = units.filter((l) => l.view);
    const earlierP = P.filter((x) => quarter(x.handover) < q).sort((a, b) => quarter(a.handover) - quarter(b.handover));
    const unitLine = units.length ? ` The ${units.length === 1 ? "unit" : "units"} RFR lists there: ${units.map((l) => `${esc(lcFirst(l.title))}, ${sizeTxt(l)}, ${esc(lcFirst(l.view))} view, at ${price(l.price)}`).join("; ")}.` : "";
    directAnswerHtml = `        <div class="ans ans-wide" id="direct-answer">
          <h2>${name} in one answer</h2>
          <p>${name} is ${esc(p.dev)}&rsquo;s branded off-plan launch under the ${esc(BRANDED[slug])} brand on <a href="/al-marjan-island">${AREA}</a>, Ras Al Khaimah: ${mix} from ${fromSpan}, ${bRankTxt}, on ${an(plan)} ${plan} plan with ${esc(p.handover)} handover, ${handoverRank}. As RFR Real Estate describes it: ${esc(p.note)}${unitLine}</p>
        </div>
`;
    faq.push(
      [`What views does ${name} have?`, viewUnits.length
        ? `The ${viewUnits.length === 1 ? "unit" : "units"} RFR Real Estate lists at ${name} ${viewUnits.length === 1 ? "has" : "have"} ${listNames(viewUnits.map((l) => `a ${esc(lcFirst(l.view))} view (${esc(lcFirst(l.title))}, ${aed(l.price)})`))}. In the listing&rsquo;s words: &ldquo;${esc(viewUnits[0].desc)}&rdquo; Views vary by floor and unit, so ask us for the floor plan and view of any unit you are looking at.`
        : `RFR Real Estate does not publish view details for ${name}; ask us for the floor plan and view of any unit.`],
      [`How does ${name} compare with other branded residences in Ras Al Khaimah?`, `${name} has ${bRankTxt}, at ${esc(p.fromTxt)}, all on ${AREA}. The others: ${listNames(bOthers)}. Its payment plan is ${plan} and its handover ${esc(p.handover)}. All side by side, with brand, price, plan and handover: <a class="ulink" href="${BRANDED_PATH}">branded residences in Ras Al Khaimah</a>.`],
      [`Does ${name} hand over later than other ${AREA} launches?`, `${q === maxQ ? `Yes. The ${esc(p.handover)} handover at ${name} is the latest in RFR Real Estate&rsquo;s current off-plan book` : `${name} hands over in ${esc(p.handover)}; ${handoverRank}`}. ${earlierP.length ? `Launches RFR lists that hand over earlier include ${listNames(earlierP.slice(0, 4).map((x) => `${nameLink(x, "ulink")} (${esc(x.handover)})`))}.` : ""} Rent on an off-plan unit starts only after handover. Every launch&rsquo;s handover and plan: <a class="ulink" href="/off-plan">off-plan projects in Ras Al Khaimah</a>.`],
    );
    if (new Set(faq.map(([q]) => q)).size !== faq.length) throw new Error(`project-pages: ${slug} has a duplicate FAQ question`);
  }
  // 1 Jan 2027: a buyer-goal answer, a buyer-goal table against the other branded residences
  // and three more FAQs on the pages in BUYER_GOAL_SLUGS only; every match is computed from
  // data.js (prices, mixes, plans, handovers) or quoted from a project's data.js note.
  let buyerGoalHtml = "";
  if (BUYER_GOAL_SLUGS.includes(slug)) {
    if (!isBranded) throw new Error(`project-pages: ${slug} is in BUYER_GOAL_SLUGS but is not branded`);
    const bP = P.filter((x) => BRANDED[x.slug]);
    const GV_TOTAL = 2000000;
    const lowest = bP.filter((x) => x.from === Math.min(...bP.map((y) => y.from)));
    const studios = bP.filter((x) => /^Studios/.test(x.mix));
    const gvOne = bP.filter((x) => x.from >= GV_TOTAL).sort((a, b) => a.from - b.from);
    const minBQ = Math.min(...bP.map((x) => quarter(x.handover)));
    const maxBQ = Math.max(...bP.map((x) => quarter(x.handover)));
    const earliest = bP.filter((x) => quarter(x.handover) === minBQ);
    const pre = (x) => Number(planOf(x).split("/")[0]);
    const leastPre = bP.filter((x) => pre(x) === Math.min(...bP.map(pre)));
    const noteHas = (s, t) => { const x = bP.find((y) => y.slug === s); if (!x || !x.note.includes(t)) throw new Error(`project-pages: ${s} note no longer says "${t}"; re-write the buyer-goal table`); return x; };
    const pool = noteHas("jw", "rental pool for owners who live abroad");
    const hotel = noteHas("w", "the most hotel-led");
    const privileges = noteHas("nobu", "Owner privileges across Nobu worldwide");
    const names = (arr) => listNames(arr.map((x) => (x.slug === slug ? `<b>${esc(x.name)}</b>` : nameLink(x))));
    const yes = (arr) => arr.some((x) => x.slug === slug);
    const GOALS = [
      ["The lowest entry price into a branded residence", `${names(lowest)} (from ${esc(lowest[0].fromTxt)})`, yes(lowest) ? `Yes: ${esc(p.fromTxt)}, the lowest of the ${NUM[bP.length]}` : `No: from ${esc(p.fromTxt)}`],
      ["A branded studio", studios.length ? `${names(studios)} (${studios.map((x) => mixCell(x.mix)).join("; ")})` : "None of the branded residences lists studios", yes(studios) ? `Yes: ${mixCell(p.mix)}` : `No: ${mixCell(p.mix)}`],
      ["A Golden Visa from one entry-level unit (AED 2,000,000 or more)", `${names(gvOne)} (from ${esc(gvOne[0].fromTxt)} up)`, yes(gvOne) ? `Yes: from ${esc(p.fromTxt)}` : `Not on one entry-level unit: from ${esc(p.fromTxt)}`],
      ["The earliest keys", `${names(earliest)} (${listNames(earliest.map((x) => esc(x.handover)))})`, yes(earliest) ? `Yes: ${esc(p.handover)}` : `No: ${esc(p.handover)}${q === maxBQ ? ", the latest of the branded residences" : ""}`],
      ["The smallest share paid before handover", `${names(leastPre)} (${listNames(leastPre.map(planOf))})`, yes(leastPre) ? `Yes: ${plan}` : `No: ${plan}, ${during}% before handover`],
      ["A rental pool while you live abroad", `${nameLink(pool)} (&ldquo;${esc(pool.note.match(/a rental pool for owners who live abroad/)[0])}&rdquo;)`, "RFR publishes no rental pool for it"],
      ["A hotel-led residence", `${nameLink(hotel)} (&ldquo;the most hotel-led&rdquo;)`, `As we describe it: &ldquo;${esc(p.note)}&rdquo;`],
      ["Brand privileges worldwide", `${nameLink(privileges)} (&ldquo;Owner privileges across Nobu worldwide&rdquo;)`, "RFR publishes no owner privileges for it"],
    ];
    if (!yes(lowest) || !yes(studios) || yes(gvOne) || yes(earliest)) throw new Error(`project-pages: ${slug} buyer-goal answer no longer matches data.js; re-write it`);
    const rows = GOALS.map(([g, m, n]) => `              <tr><th scope="row">${g}</th><td>${m}</td><td>${n}</td></tr>`).join("\n");
    const goalAnswer = `${name} suits buyers whose goal is the lowest entry into a branded residence on ${AREA}, or a branded studio: at ${fromSpan} it has ${`the lowest starting price of the ${NUM[bP.length]} branded residences RFR Real Estate lists`}, and it is the only one of them with studios. It suits less well if you want the earliest keys (its ${esc(p.handover)} handover is the latest of the ${NUM[bP.length]}) or a Golden Visa from one entry-level unit, since ${esc(p.fromTxt)} is below the AED 2,000,000 total.`;
    buyerGoalHtml = `        <div class="ans ans-wide" id="buyer-goals">
          <h2>Is ${name} right for your goal?</h2>
          <p>${goalAnswer}</p>
          <div class="ans-scroll">
          <table class="ans-table">
            <thead><tr><th scope="col">Your goal</th><th scope="col">Best match among the ${NUM[bP.length]} branded residences we list</th><th scope="col">${name}</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
          </div>
          <p>Matches are read from our published starting prices, unit mixes, payment plans, handovers and project notes; they are not a recommendation. Every branded launch side by side: <a href="${BRANDED_PATH}">branded residences in Ras Al Khaimah</a>.</p>
        </div>
`;
    const unit = units[0];
    if (!unit) throw new Error(`project-pages: ${slug} has no listed unit; re-write the pay-before-handover FAQ`);
    const preAmt = Math.round((unit.price * during) / 100);
    const postAmt = unit.price - preAmt;
    const loanMax = Math.round((unit.price * OFF_PLAN_LTV) / 100);
    faq.push(
      [`Who is ${name} best suited to?`, `${name} best suits buyers who want the lowest entry into a branded residence in Ras Al Khaimah or a branded studio: RFR Real Estate lists it from ${esc(p.fromTxt)}, the lowest starting price of the ${NUM[bP.length]} branded residences it lists, and it is the only one of them with studios. Buyers who want the earliest keys or a Golden Visa from one entry-level unit should compare ${listNames(earliest.map((x) => nameLink(x, "ulink")))} and the launches from AED 2,000,000. <a class="ulink" href="#buyer-goals">Buyer goals compared</a>.`],
      [`How much do I pay before handover at ${name}?`, `On the ${NUM[unit.beds]}-bedroom unit RFR Real Estate lists at ${name}, ${aed(unit.price)} on ${an(plan)} ${plan} plan, ${during}% during construction is ${aed(preAmt)} and ${after}% on or after handover is ${aed(postAmt)}. Ask for the SPA payment schedule in writing. <a class="ulink" href="/off-plan-payment-plans-ras-al-khaimah">Off-plan payment plans in Ras Al Khaimah</a>.`],
      [`Can I get a mortgage on ${name}?`, `${name} is off-plan, and RFR Real Estate&rsquo;s guides quote the Central Bank of the UAE cap of ${OFF_PLAN_LTV}% of the property value on off-plan mortgages; on the ${aed(unit.price)} ${NUM[unit.beds]}-bedroom unit RFR lists there, that is at most ${aed(loanMax)}. Without a mortgage, the ${plan} developer plan above applies. Confirm terms with the bank before you sign. <a class="ulink" href="/off-plan-vs-ready-property-ras-al-khaimah">Off-plan vs ready property</a>.`],
    );
    if (new Set(faq.map(([q]) => q)).size !== faq.length) throw new Error(`project-pages: ${slug} has a duplicate FAQ question`);
  }
  // 1 Jan 2027: an "in one answer" block naming RFR Real Estate and linking the island apartment
  // guide, and two more FAQs, on the pages in ISLAND_ANSWER_SLUGS only; every fact from data.js.
  if (ISLAND_ANSWER_SLUGS.includes(slug)) {
    if (isBranded || DIRECT_ANSWER_SLUGS.includes(slug)) throw new Error(`project-pages: ${slug} is in ISLAND_ANSWER_SLUGS but already has a branded direct answer`);
    const unit = units[0];
    if (units.length !== 1 || !unit) throw new Error(`project-pages: ${slug} no longer has exactly one listed unit; re-write the island answer`);
    const preAmt = Math.round((unit.price * during) / 100);
    const postAmt = unit.price - preAmt;
    const unitTxt = `the ${esc(lcFirst(unit.title))} (${sizeTxt(unit)}, ${esc(lcFirst(unit.view))} view) at ${price(unit.price)}, listed &ldquo;${esc(unit.status)}&rdquo;`;
    directAnswerHtml = `        <div class="ans ans-wide" id="direct-answer">
          <h2>${name} in one answer</h2>
          <p>${name} is ${esc(p.dev)}&rsquo;s off-plan launch of ${mix} on <a href="/al-marjan-island">${AREA}</a>, Ras Al Khaimah, from ${fromSpan} (${priceRank}), on ${an(plan)} ${plan} plan with a scheduled ${esc(p.handover)} handover. RFR Real Estate lists ${unitTxt}, and compares it with every apartment it lists for sale on the island: <a href="${MARJAN_APTS_PATH}">${AREA} apartments for sale</a>.</p>
        </div>
`;
    faq.push(
      [`How does ${name} compare with other ${AREA} apartment launches?`, `RFR Real Estate lists ${name} from ${esc(p.fromTxt)}, ${priceRank.replace(/<[^>]+>/g, "")}, on ${an(plan)} ${plan} plan (${planCompare || `plans across the ${nine} run ${planRange}`}), with a scheduled ${esc(p.handover)} handover: ${handoverRank}. Every launch and every apartment RFR lists on the island, side by side: <a class="ulink" href="${MARJAN_APTS_PATH}">${AREA} apartments for sale</a>.`],
      [`How much do I pay before handover at ${name}?`, `On the ${esc(lcFirst(unit.title))}${unit.title.includes(nm) ? "" : ` at ${name}`} that RFR Real Estate lists, ${aed(unit.price)} on ${an(plan)} ${plan} plan, ${during}% during construction is ${aed(preAmt)} and ${after}% on or after handover is ${aed(postAmt)}. Handover is scheduled for ${esc(p.handover)} and dates can slip, so ask for the SPA payment schedule in writing. <a class="ulink" href="/off-plan-payment-plans-ras-al-khaimah">Off-plan payment plans in Ras Al Khaimah</a>.`],
    );
    if (faq.length !== 10) throw new Error(`project-pages: ${slug} expected 10 FAQs`);
    if (new Set(faq.map(([q]) => q)).size !== faq.length) throw new Error(`project-pages: ${slug} has a duplicate FAQ question`);
  }
  // 2 Jan 2027: a money answer, a by-the-numbers table on the unit RFR lists and two more FAQs
  // (what it is; Golden Visa gap) on the pages in COST_ANSWER_SLUGS only. Price, plan, handover
  // and mix are data.js; the loan cap is OFF_PLAN_LTV; the AED 2,000,000 total and "one or more"
  // rule are ICP's, as on /golden-visa-property-ras-al-khaimah. No fee copy (see the guard).
  let costHtml = "";
  if (COST_ANSWER_SLUGS.includes(slug)) {
    if (!isBranded) throw new Error(`project-pages: ${slug} is in COST_ANSWER_SLUGS but is not branded; re-write the definition`);
    const unit = units[0];
    if (units.length !== 1 || !unit) throw new Error(`project-pages: ${slug} no longer has exactly one listed unit; re-write the money answer`);
    const GV_TOTAL = 2000000;
    if (unit.price >= GV_TOTAL) throw new Error(`project-pages: ${slug} listed unit now reaches the Golden Visa total; re-write the gap copy`);
    const loanMax = Math.round((unit.price * OFF_PLAN_LTV) / 100);
    const preAmt = Math.round((unit.price * during) / 100);
    const gap = GV_TOTAL - unit.price;
    const unitName = `${NUM[unit.beds]}-bedroom unit`;
    const moneyAnswer = `${name} in Ras Al Khaimah is ${esc(p.dev)}&rsquo;s branded off-plan launch under the ${esc(BRANDED[slug])} brand on ${AREA}, with ${mix} from ${fromSpan} and a scheduled ${esc(p.handover)} handover. On the ${unitName} RFR Real Estate lists there at ${price(unit.price)}, the ${plan} plan means ${price(preAmt)} during construction, a bank can lend at most ${price(loanMax)} as it is off-plan, and the unit is ${price(gap)} short of the AED 2,000,000 Golden Visa total on its own.`;
    const cw = moneyAnswer.replace(/<[^>]+>/g, "").split(/\s+/).length;
    if (cw < 40 || cw > 95) throw new Error(`project-pages: ${slug} money answer is ${cw} words; keep it 40-95`);
    const rows = [
      ["Asking price", price(unit.price), `The ${esc(lcFirst(unit.title))} RFR lists (${sizeTxt(unit)}, ${esc(lcFirst(unit.view))} view), marked &ldquo;${esc(unit.status)}&rdquo;`],
      [`Paid during construction (${during}%)`, price(preAmt), `On the ${plan} plan; dates in the developer&rsquo;s SPA schedule`],
      [`Paid on or after handover (${after}%)`, price(unit.price - preAmt), `Handover scheduled for ${esc(p.handover)}; check the date in the SPA`],
      [`Largest bank loan (off-plan, ${OFF_PLAN_LTV}%)`, price(loanMax), `Central Bank of the UAE cap: <a href="/mortgage-ras-al-khaimah">mortgages in Ras Al Khaimah</a>`],
      ["Your own money, at least", price(unit.price - loanMax), "Before fees; each bank decides what it will lend"],
      ["Gap to the AED 2,000,000 Golden Visa total", price(gap), `ICP counts one or more properties; off-plan units must be from an approved local developer: <a href="/golden-visa-property-ras-al-khaimah">Golden Visa through property</a>`],
    ].map(([a, b, c]) => `              <tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`).join("\n");
    costHtml = `        <div class="ans ans-wide" id="by-the-numbers">
          <h2>${name} by the numbers</h2>
          <p>${moneyAnswer}</p>
          <div class="ans-scroll">
          <table class="ans-table">
            <thead><tr><th scope="col">On the unit RFR lists</th><th scope="col">Amount</th><th scope="col">Note</th></tr></thead>
            <tbody>
${rows}
            </tbody>
          </table>
          </div>
          <p>Worked out on the asking price; government fees, our agency fee and developer charges are on top. Renting while it is built? Both sides are set out in <a href="/rent-or-buy-property-in-ras-al-khaimah">rent or buy in Ras Al Khaimah</a>.</p>
        </div>
`;
    faq.push(
      [`What is ${name} in Ras Al Khaimah?`, `${name}, in RFR Real Estate&rsquo;s off-plan book, is ${esc(p.dev)}&rsquo;s branded residence under the ${esc(BRANDED[slug])} brand on ${AREA}, Ras Al Khaimah: an off-plan launch of ${mix} from ${esc(p.fromTxt)} on ${an(plan)} ${plan} plan, with handover scheduled for ${esc(p.handover)}. It is a residential project, not a separate area; the area is ${AREA}. <a class="ulink" href="#by-the-numbers">${name} by the numbers</a>.`],
      [`How much more property do I need with a ${name} unit for a Golden Visa?`, `RFR Real Estate&rsquo;s figures put the ${unitName} it lists at ${name}, ${aed(unit.price)}, ${aed(gap)} short of the AED 2,000,000 total ICP sets for real estate investors. ICP counts one or more properties, so other property can make up the gap; off-plan units must be bought from an approved local developer, which we confirm for your purchase. RFR does not issue visas. <a class="ulink" href="/golden-visa-property-ras-al-khaimah">Golden Visa through property in Ras Al Khaimah</a>.`],
    );
    if (new Set(faq.map(([q]) => q)).size !== faq.length) throw new Error(`project-pages: ${slug} has a duplicate FAQ question`);
  }

  const mainHtml = `  <section class="phx hx" aria-label="${name}">
    <div class="phx-bg" aria-hidden="true"><img class="is-on" src="${IMG}" alt="" fetchpriority="high"></div>
    <div class="wrap hx-in">
      <p class="giant sand hx-t" data-split>${name}</p>
      <div class="hx-block">
        <p class="hx-label">Off-plan &middot; ${AREA}, Ras Al Khaimah</p>
        <p class="hx-text">${mix.charAt(0).toUpperCase() + mix.slice(1)} from ${fromSpan}, on ${an(plan)} ${plan} plan, handing over in ${esc(p.handover)}.</p>
        <a class="pill solid" href="#short-answer"><span class="roll">The short answer</span><i class="pill-arrow" aria-hidden="true"></i></a>
      </div>
    </div>

    <a class="hx-down" href="#short-answer" aria-label="Scroll down"><span aria-hidden="true">&darr;</span></a>
  </section>

  <section class="sec light-2" id="short-answer" aria-labelledby="pp-t">
    <div class="wrap">
      <div class="guide-head rv">
        <div><p class="kicker">( ${name} )</p><h1 class="title sm" id="pp-t">${name}, <em>Ras Al Khaimah.</em></h1></div>
        <p class="lede">By the <a class="ulink" href="/about#team">RFR Advisory team</a> &middot; Updated ${longDate(MODIFIED)}. What ${name} is, who is building it, what it costs, the payment plan and the handover date.</p>
      </div>
      <div class="ans-grid rv">
        <div class="ans ans-wide" id="in-short">
          <h2>Short answer: what is ${name}?</h2>
          <p>${shortAnswer}</p>
        </div>
${directAnswerHtml}${buyerGoalHtml}${costHtml}        <div class="ans ans-wide" id="at-a-glance">
          <h2>${name} at a glance</h2>
          <div class="ans-scroll">
          <table class="ans-table">
            <thead><tr><th scope="col">Key fact</th><th scope="col">${name}</th></tr></thead>
            <tbody>
              <tr><th scope="row">What it is</th><td>An off-plan launch of homes for sale</td></tr>
              <tr><th scope="row">Location</th><td>${AREA}, Ras Al Khaimah, United Arab Emirates</td></tr>
              <tr><th scope="row">Developer</th><td>${esc(p.dev)}</td></tr>
              <tr><th scope="row">Unit types</th><td>${mixCell(p.mix)}</td></tr>
              <tr><th scope="row">Starting price</th><td>From ${fromSpan}</td></tr>
              <tr><th scope="row">Payment plan</th><td>${plan}: ${during}% during construction, ${after}% on or after handover</td></tr>
              <tr><th scope="row">Handover</th><td>${esc(p.handover)}</td></tr>
              <tr><th scope="row">Ownership</th><td>Freehold. ${AREA} is a designated freehold area, so foreign buyers can own outright</td></tr>
${unitRow}              <tr><th scope="row">Drive times from ${AREA}</th><td>Al Hamra Marina 12 min &middot; RAK Airport 35 min &middot; Dubai airport (DXB) 55 min</td></tr>
            </tbody>
          </table>
          </div>
          <p>Starting prices are the lowest entry point; floor, view and payment plan move the final figure, and we send exact unit-level pricing on request: <a href="#contact">ask us</a>.</p>
        </div>
        <div class="ans" id="cost">
          <h2>How much does ${name} cost?</h2>
          <p>Starting prices are from ${fromSpan}, ${priceRank}.${units.length ? ` ${units.map((l) => `The ${esc(lcFirst(l.title))} we list is ${price(l.price)}.`).join(" ")}` : ""} Compare ready homes and the other launches in our <a href="/ras-al-khaimah-property-prices">Ras Al Khaimah property prices</a> guide.</p>
          <p>Buying for residency? ICP counts off-plan units with a total value of at least AED 2,000,000, bought from an approved local real estate company, towards a UAE Golden Visa. ${gv} Details: <a href="/golden-visa-property-ras-al-khaimah">Golden Visa through property in Ras Al Khaimah</a>.</p>
        </div>
        <div class="ans" id="payment-plan">
          <h2>What is the ${name} payment plan?</h2>
          <p>${plan}: ${during}% of the price is paid during construction and ${after}% on or after handover. Plans on the launches we list run from ${planRange}${planCompare ? `, so ${name} asks for ${planCompare}` : ""}${samePlan.length ? `; ${listNames(samePlan.map((x) => nameLink(x)))} ${samePlan.length > 1 ? "are" : "is"} on the same plan` : ""}.</p>
          <p>Ask for the SPA payment schedule in writing, work out how much you pay before handover and ask what happens if the date moves. Every launch&rsquo;s plan in dirhams, side by side: <a href="/off-plan-payment-plans-ras-al-khaimah">off-plan payment plans in Ras Al Khaimah</a>.</p>
        </div>
        <div class="ans" id="handover">
          <h2>When is ${name} handover?</h2>
          <p>${esc(p.handover)}, ${handoverRank}.${sameQ.length ? ` ${listNames(sameQ.map((x) => nameLink(x)))} ${sameQ.length > 1 ? "are" : "is"} due in the same quarter.` : ""}</p>
          <p>Handover dates can slip, so ask what happens if the date moves before you sign.</p>
          <p>Need a home in Ras Al Khaimah until the keys? RFR&rsquo;s starting rents by area are in <a href="/cheapest-area-to-rent-in-ras-al-khaimah">the cheapest area to rent in Ras Al Khaimah</a>, and renting against buying is set out in <a href="/rent-or-buy-property-in-ras-al-khaimah">rent or buy in Ras Al Khaimah</a>.</p>
        </div>
        <div class="ans" id="developer">
          <h2>Who is the developer of ${name}?</h2>
          <p>${esc(p.dev)}. ${esc(p.note).replace(/\b(beachfront|southern beach)\b/, (m) => `<a href="/beachfront-property-ras-al-khaimah">${m}</a>`)}${sameDev.length ? ` ${esc(p.dev)} is also building ${listNames(sameDev.map((x) => nameLink(x)))}.` : ""}</p>
          <p>With any <a href="/how-to-buy-property-in-ras-al-khaimah">off-plan purchase</a>, check the developer&rsquo;s track record, the payment plan and the exact plot before you sign. We <a href="/services#investment">do that with you</a>.</p>
${brandedPara}${studiosPara}${threeBedPara}${marjanAptsPara}        </div>
${unitSection}      </div>
      <p class="ans-note rv">General information, not a valuation, legal or financial advice, and not a recommendation to buy. Facts are from RFR&rsquo;s current off-plan book; ask us to confirm price, availability and the payment schedule for any unit before you commit. Can you own here as a foreigner? <a class="ulink" href="/can-foreigners-buy-property-in-ras-al-khaimah">Can foreigners buy property in Ras Al Khaimah?</a></p>
    </div>
  </section>

  <section class="sec light area-sec" id="facts" aria-labelledby="facts-t">
    <div class="wrap ad">
      <div class="ad-media rv"><figure class="media"><img src="${IMG}" alt="${esc(p.alt)}" loading="lazy"></figure></div>
      <div class="ad-body">
        <div class="rv">
          <p class="kicker">( Facts )</p>
          <h2 class="title" id="facts-t">${name} <em>in numbers.</em></h2>
          <p class="ad-tag">${esc(p.note)}</p>
        </div>
        <dl class="ad-stats rv">
          <div><dt>Location</dt><dd>${AREA}, Ras Al Khaimah</dd></div>
          <div><dt>Developer</dt><dd>${esc(p.dev)}</dd></div>
          <div><dt>From</dt><dd>${fromSpan}</dd></div>
          <div><dt>Payment plan</dt><dd>${esc(p.plan)}</dd></div>
          <div><dt>Handover</dt><dd>${esc(p.handover)}</dd></div>
          <div><dt>Unit mix</dt><dd>${mixCell(p.mix)}</dd></div>
        </dl>
        <div class="actions rv">
          <a class="pill" href="#compare"><span class="roll">Compare with the other launches</span><i class="pill-arrow" aria-hidden="true"></i></a>
          <a class="tlink" href="${brochure}" target="_blank" rel="noopener"><span class="roll">Ask for the brochure &#8599;</span></a>
        </div>
      </div>
    </div>
  </section>

  <section class="sec dark op-launches" id="on-rfr" aria-labelledby="ppl-t">
    <div class="wrap">
      <div class="sec-head rv">
        <div>
          <p class="kicker">( On RFR now )</p>
          <h2 class="title" id="ppl-t">${units.length ? `The launch, and the <em>${units.length === 1 ? "unit" : "units"} we list.</em>` : `The launch <em>on RFR.</em>`}</h2>
        </div>
        <p class="lede">The ${name} card from our <a href="/off-plan#${esc(slug)}">off-plan comparison</a>${units.length ? `, and the ${name} ${units.length === 1 ? "unit" : "units"} from our listings` : ""}. Ask us what&rsquo;s left before you decide.</p>
      </div>
      <div class="op-grid">
        <article class="pcard rv" id="launch">
          <figure class="media zoom"><img src="${IMG}" alt="${esc(p.alt)}" loading="lazy"><span class="ltag">Handover ${esc(p.handover)}</span></figure>
          <div class="pcard-body">
            <div class="pcard-top"><span class="op-n">${num2}</span></div>
            <h3>${name}</h3>
            <p class="op-dev">${esc(p.dev)} &middot; ${AREA}</p>
            <p class="pnote">${esc(p.note)}</p>
            <dl>
              <dt>From</dt><dd><span class="price op-price" data-aed="${p.from}">${esc(p.fromTxt)}</span></dd>
              <dt>Plan</dt><dd class="op-plan">${esc(p.plan)} <span class="op-bar" aria-hidden="true"><i style="width:${during}%"></i><i style="width:${after}%"></i></span></dd>
              <dt>Unit mix</dt><dd>${mixCell(p.mix)}</dd>
            </dl>
            <div class="pcard-foot">
              <a class="tlink" href="${brochure}" target="_blank" rel="noopener"><span class="roll">Brochure &#8599;</span></a>
              <a class="tlink" href="${avail}" target="_blank" rel="noopener"><span class="roll">Availability &#8599;</span></a>
            </div>
          </div>
        </article>
${unitCards}
      </div>
    </div>
  </section>

  <section class="sec light-2" id="compare" aria-labelledby="cmp-t">
    <div class="wrap">
      <div class="guide-head rv">
        <div><p class="kicker">( Compare )</p><h2 class="title sm" id="cmp-t">${name} <em>vs the other launches.</em></h2></div>
        <p class="lede">All ${nine} off-plan launches RFR lists on ${AREA}, with developer, unit mix, starting price, payment plan and handover. Each project name opens its own page.</p>
      </div>
      <div class="ans-grid rv">
        <div class="ans ans-wide" id="compare-table">
${compareTable(slug)}
        </div>
      </div>
    </div>
  </section>

  <section class="sec light" id="faq" aria-labelledby="faq-t">
    <div class="wrap faq-wrap">
      <div class="rv">
        <p class="kicker">( FAQ )</p>
        <h2 class="title" id="faq-t">${name} <em>questions.</em></h2>
      </div>
      <div class="faq rv">
${faq.map(([q, a]) => faqItem(q, a)).join("\n")}
      </div>
    </div>
  </section>

  <section class="sec dark cta-band" id="contact" aria-labelledby="cta-t">
    <div class="wrap cta-in">
      <div class="rv">
        <p class="kicker">Launches move fast</p>
        <h2 class="title" id="cta-t">Ask us what&rsquo;s left at <em>${name}.</em></h2>
        <p class="lede">We&rsquo;ll send current availability, floor plans and the payment plan, and say plainly if we&rsquo;d skip it.</p>
      </div>
      <div class="cta-side rv">
        <div class="cline"><span>Call</span><b>+971 58 501 5885</b></div>
        <div class="cline"><span>WhatsApp</span><a class="ulink" href="${avail}" target="_blank" rel="noopener">Message directly &#8599;</a></div>
        <div class="cline"><span>Email</span><b>info@rfrrealestate.com</b></div>
        <div class="actions"><a class="pill on-dark" href="${avail}" target="_blank" rel="noopener"><span class="roll">WhatsApp an advisor</span><i class="pill-arrow" aria-hidden="true"></i></a></div>
      </div>
    </div>
  </section>`;

  // Guards: the figures on the page are the data.js ones.
  if (!mainHtml.includes(`data-aed="${p.from}">${esc(p.fromTxt)}<`)) throw new Error(`project-pages: ${slug} starting price not shown`);
  for (const l of units) if (!mainHtml.includes(`data-aed="${l.price}">${aed(l.price)}<`)) throw new Error(`project-pages: listing ${l.slug} price not shown`);
  if (/Wynn|registration fee|\(studio\)/.test(mainHtml)) throw new Error(`project-pages: ${slug} page mentions Wynn, fees or the area studio line`);
  for (const href of ["/off-plan", "/al-marjan-island", "/ras-al-khaimah-property-prices", "#contact", ...(isBranded ? [BRANDED_PATH] : []), ...(offersStudios ? [STUDIOS_PATH] : []), ...(offersThreeBed ? [THREE_BED_PATH] : []), MARJAN_APTS_PATH])
    if (!mainHtml.includes(`href="${href}"`)) throw new Error(`project-pages: ${slug} page has no link to ${href}`);
  const answerSentences = shortAnswer.replace(/<[^>]+>/g, "").split(/(?<=\.)\s+(?=[A-Z])/);
  if (answerSentences.length !== 2) throw new Error(`project-pages: ${slug} short answer is ${answerSentences.length} sentences, needs 2`);

  const TITLE = titleFor(p);
  const DESCRIPTION = descriptionFor(p);
  const props = [
    ["Developer", p.dev],
    ["Status", "Off-plan"],
    ["Unit types", p.mix],
    ["Starting price", aed(p.from)],
    ["Payment plan", plan],
    ["Handover", p.handover],
    ["Ownership", "Freehold"],
  ].map(([n, v]) => ({ "@type": "PropertyValue", name: n, value: v }));
  const ldJson = {"@context":"https://schema.org","@graph":[
    ...ORG_WEBSITE,
    {"@type":"BreadcrumbList","@id":`${PAGE}#breadcrumb`,"itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":`${SITE}/`},{"@type":"ListItem","position":2,"name":"Off-Plan","item":`${SITE}/off-plan`},{"@type":"ListItem","position":3,"name":nm,"item":PAGE}]},
    {"@type":"WebPage","@id":`${PAGE}#webpage`,"url":PAGE,"name":H1_TEXT,"isPartOf":{"@id":`${SITE}/#website`},"publisher":{"@id":`${SITE}/#business`},"inLanguage":"en","primaryImageOfPage":{"@type":"ImageObject","url":`${SITE}/${IMG}`},"about":{"@id":`${PAGE}#place`},"breadcrumb":{"@id":`${PAGE}#breadcrumb`},"description":DESCRIPTION,"datePublished":PROJECT_PAGES_PUBLISHED,"dateModified":MODIFIED,"mainEntity":{"@id":`${PAGE}#place`}},
    {"@type":["Place","Residence"],"@id":`${PAGE}#place`,"name":nm,"alternateName":[`${nm} Ras Al Khaimah`,`${nm} Al Marjan Island`],"description":shortAnswer.replace(/<[^>]+>/g, "").replace(/&ndash;/g, "–").replace(/&amp;/g, "&").split(/(?<=\.)\s+(?=[A-Z])/)[0],"url":PAGE,"image":`${SITE}/${IMG}`,"address":{"@type":"PostalAddress","addressLocality":AREA,"addressRegion":"Ras Al Khaimah","addressCountry":"AE"},"containedInPlace":{"@type":"Place","name":AREA,"url":`${SITE}/al-marjan-island`,"containedInPlace":{"@type":"AdministrativeArea","name":"Ras Al Khaimah","containedInPlace":{"@type":"Country","name":"United Arab Emirates"}}},"additionalProperty":props},
  ]};

  return { project: p, path: PATH, pageKey: PATH.slice(1), title: TITLE, description: DESCRIPTION, h1: H1_TEXT, mainHtml, ldJson };
}
