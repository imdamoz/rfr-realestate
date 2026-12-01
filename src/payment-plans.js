// Off-plan payment plans of every launch in data.js (R.projects), worked out
// at build time. Used by /off-plan-payment-plans-ras-al-khaimah. Never
// hand-type a plan split, an AED amount or a handover date in that page's
// HTML partial: import them from here (the page's build checks the partial).
//
// What data.js says, and what it does not: each project has a "plan" such as
// "60 / 40", which the site explains as 60% paid during construction and 40%
// on or after handover (/services glossary, /off-plan, every project page).
// data.js has no booking deposit / down payment figure and does not say how
// much of the second share, if any, falls after handover. So the page never
// states a down payment and never says a project has a post-handover plan.
// The AED amounts are the split applied to the developer's starting price
// ("from"), labelled as such.
//
// Build guard: PLANS_CHECKED is the slug:plan:from:handover of every project
// on PLANS_AS_OF. If data.js changes, the build fails until someone re-checks
// the page, sets PLANS_AS_OF to that day, updates PLANS_CHECKED and updates
// the hard-coded payment-plan lines in public/llms.txt and
// public/llms-full.txt. That keeps the printed date and the llms files from
// going stale.
import { RFR as R } from "./data.js";

export const PLANS_AS_OF = "2026-12-01";
const PLANS_CHECKED = "address:80 / 20:2400000:Q1 2028|nobu:60 / 40:2100000:Q1 2028|jw:60 / 40:2950000:Q4 2027|nikki:60 / 40:1750000:Q4 2028|w:50 / 50:4060000:Dec 2027|costa:70 / 30:2100000:Q3 2028|manta:50 / 50:1200000:Q4 2026|sora:60 / 40:2800000:Q4 2026|masa:60 / 40:920000:Q4 2026";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
if (!/^\d{4}-\d{2}-\d{2}$/.test(PLANS_AS_OF)) throw new Error("payment-plans: PLANS_AS_OF must be YYYY-MM-DD");
const [Y, M, D] = PLANS_AS_OF.split("-").map(Number);
export const PLANS_DATE = `${D} ${MONTHS[M - 1]} ${Y}`;

const signature = R.projects.map((p) => `${p.slug}:${p.plan}:${p.from}:${p.handover}`).join("|");
if (signature !== PLANS_CHECKED)
  throw new Error(`payment-plans: the off-plan projects in data.js changed since ${PLANS_AS_OF}. Re-check /off-plan-payment-plans-ras-al-khaimah, then update PLANS_AS_OF and PLANS_CHECKED in src/payment-plans.js and the payment-plan lines in public/llms.txt and public/llms-full.txt. Now: ${signature}`);

export const planOf = (p) => String(p.plan).replace(/\s*\/\s*/, "/");

// Sort key for handover strings such as "Q4 2026" or "Dec 2027".
const MON3 = MONTHS.map((m) => m.slice(0, 3));
export function handoverKey(h) {
  let m = /^Q([1-4]) (\d{4})$/.exec(h);
  if (m) return Number(m[2]) * 12 + Number(m[1]) * 3;
  m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(h);
  if (m && MON3.includes(m[1])) return Number(m[2]) * 12 + MON3.indexOf(m[1]) + 1;
  throw new Error(`payment-plans: cannot read handover "${h}"`);
}

// One row per project: split, and that split applied to the starting price.
export const planRows = R.projects.map((p) => {
  for (const k of ["name", "dev", "from", "fromTxt", "plan", "handover"])
    if (p[k] == null || p[k] === "") throw new Error(`payment-plans: project ${p.slug} has no ${k} in data.js`);
  const m = /^(\d+)\s*\/\s*(\d+)$/.exec(p.plan);
  if (!m) throw new Error(`payment-plans: cannot read plan "${p.plan}" for ${p.slug}`);
  const during = Number(m[1]);
  const after = Number(m[2]);
  if (during + after !== 100) throw new Error(`payment-plans: plan "${p.plan}" for ${p.slug} does not add up to 100`);
  if (!Number.isFinite(p.from) || p.from <= 0) throw new Error(`payment-plans: project ${p.slug} needs a positive numeric "from"`);
  const duringAed = Math.round((p.from * during) / 100);
  return { p, plan: planOf(p), during, after, duringAed, afterAed: p.from - duringAed, hk: handoverKey(p.handover) };
});

// Least paid before handover first (share), then lowest starting price.
export const byShare = [...planRows].sort((a, b) => a.during - b.during || a.p.from - b.p.from || a.p.name.localeCompare(b.p.name));
// Lowest AED amount paid during construction (at the starting price) first.
export const byDuringAed = [...planRows].sort((a, b) => a.duringAed - b.duringAed || a.p.name.localeCompare(b.p.name));
// Earliest handover first.
export const byHandover = [...planRows].sort((a, b) => a.hk - b.hk || a.p.from - b.p.from);

// Distinct splits, most paid during construction first ("80/20", "70/30", ...).
export const plans = [...new Set(planRows.map((r) => r.plan))].sort((a, b) => parseInt(b, 10) - parseInt(a, 10));
export const onPlan = (pl) => planRows.filter((r) => r.plan === pl);
if (plans.length < 2) throw new Error("payment-plans: fewer than two different plans in data.js; rewrite the range copy");
export const highest = plans[0]; // most paid before handover
export const lowest = plans[plans.length - 1]; // least paid before handover

export const num = (n) => Number(n).toLocaleString("en-US");
export const aed = (n) => `AED ${num(n)}`;
