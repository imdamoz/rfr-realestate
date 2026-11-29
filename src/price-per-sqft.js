// Asking price per square foot of the homes RFR lists for sale, worked out at
// build time from data.js (asking price ÷ size, rounded to the nearest whole
// AED). Used by /ras-al-khaimah-property-prices (sentence, table, FAQ) and
// /al-marjan-island (FAQ). Never hand-type these numbers in a page: import them
// from here.
//
// A listing counts when cat is "buy" and both price and sqft are present, so a
// listing with a null price (the plot) is left out.
//
// Build guard: PSF_CHECKED is the slug:price:sqft of every listing that counted
// on PSF_AS_OF. If data.js changes, the build fails until someone re-checks the
// numbers, sets PSF_AS_OF to that day, updates PSF_CHECKED and updates the
// hard-coded "Price per square foot" line in public/llms-full.txt. That keeps
// the printed date and llms-full.txt from going stale.
import { RFR as R } from "./data.js";

export const PSF_AS_OF = "2026-11-29";
const PSF_CHECKED = "address-2bed:2400000:1290|nikki-1bed:1750000:880|costa-2bed:2100000:1180|manta-studio:1200000:480|masa-1bed:920000:760";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
if (!/^\d{4}-\d{2}-\d{2}$/.test(PSF_AS_OF)) throw new Error("price-per-sqft: PSF_AS_OF must be YYYY-MM-DD");
const [Y, M, D] = PSF_AS_OF.split("-").map(Number);
export const PSF_DATE = `${D} ${MONTHS[M - 1]} ${Y}`;

export const num = (n) => Number(n).toLocaleString("en-US");

const counted = R.listings.filter((l) => l.cat === "buy" && l.price != null && l.sqft != null);
for (const l of counted) {
  if (!Number.isFinite(l.price) || l.price <= 0 || !Number.isFinite(l.sqft) || l.sqft <= 0)
    throw new Error(`price-per-sqft: listing ${l.slug} needs a positive numeric price and sqft in data.js`);
}
const signature = counted.map((l) => `${l.slug}:${l.price}:${l.sqft}`).join("|");
if (signature !== PSF_CHECKED)
  throw new Error(`price-per-sqft: the for-sale listings in data.js changed since ${PSF_AS_OF}. Re-check the numbers, then update PSF_AS_OF and PSF_CHECKED in src/price-per-sqft.js and the "Price per square foot" line in public/llms-full.txt. Now: ${signature}`);

// Every counted home, lowest AED per sq ft first.
export const psfHomes = counted
  .map((l) => {
    const area = R.areas.find((a) => a.slug === l.area);
    if (!area) throw new Error(`price-per-sqft: no area "${l.area}" in data.js for listing ${l.slug}`);
    const project = l.project ? R.projects.find((p) => p.slug === l.project) : null;
    if (l.project && !project) throw new Error(`price-per-sqft: no project "${l.project}" in data.js for listing ${l.slug}`);
    return { l, area, project, psf: Math.round(l.price / l.sqft) };
  })
  .sort((a, b) => a.psf - b.psf || a.l.title.localeCompare(b.l.title));

// Buy listings left out because they have no published price or no size.
export const psfSkipped = R.listings.filter((l) => l.cat === "buy" && !counted.includes(l));

export function psfRange(homes) {
  if (homes.length < 2) throw new Error("price-per-sqft: fewer than two homes with a price and a size; rewrite the range sentence");
  const low = homes[0];
  const high = homes[homes.length - 1];
  if (!(low.psf < high.psf)) throw new Error("price-per-sqft: no range (lowest equals highest); rewrite the range sentence");
  return { n: homes.length, min: low.psf, max: high.psf, low, high };
}

// The quotable sentence. `where` is "" or e.g. " on Al Marjan Island".
export function psfSentence(homes, where = "") {
  const r = psfRange(homes);
  return `Among the homes RFR lists for sale${where}, asking prices run from about AED ${num(r.min)} to AED ${num(r.max)} per square foot (${r.n} homes, worked out as asking price ÷ size, ${PSF_DATE}).`;
}

const lcFirst = (t) => t.charAt(0).toLowerCase() + t.slice(1);
// "The lowest is the 1-bed at Masa Residence and the highest is the studio at Manta Bay."
export function psfExtremes(homes) {
  const r = psfRange(homes);
  return `The lowest is the ${lcFirst(r.low.l.title)} and the highest is the ${lcFirst(r.high.l.title)}.`;
}

export const PSF_CAVEAT = "These are asking prices of RFR’s own listings, not a market average; RFR confirms unit-level pricing on request.";
