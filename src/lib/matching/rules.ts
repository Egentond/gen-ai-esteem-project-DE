import { formOptions } from "@/content/site";
import type { PoolBrand } from "@/content/sample-brands";
import type { Application } from "@/lib/application";

/**
 * Plain rules that run before the model sees anything.
 * They handle the cases where a rule is more reliable than an LLM.
 */

export type FounderInput = Pick<
  Application,
  "brand_name" | "website" | "category" | "monthly_orders" | "audience" | "formats" | "dream_partner"
>;

export type RemovedCandidate = { id: string; brand_name: string; reason: string };

const VAGUE_AUDIENCE = /\b(everyone|everybody|anyone|anybody|all ages|all people|people in general|general public)\b/i;

/** Max allowed gap between order-volume buckets (e.g. "Under 100" vs "2,000–10,000" is a gap of 3). */
const MAX_SIZE_GAP = 2;

/** What a useful customer description covers. Used for the live checklist and the follow-up questions. */
const SIGNALS = {
  who: /\b(\d{2}\s*(to|-|–)\s*\d{2}|\d0s|late \d0s|early \d0s|teens?|teenagers?|students?|parents?|moms?|mums?|mothers?|dads?|fathers?|women|men|girls|boys|professionals|retirees|couples|famil(y|ies)|gen ?z|millennials|owners|households)\b/i,
  into: /\b(into|loves?|go(es)? to|follows?|do(es)?|plays?|practi[cs]es?|trains?|runs?|runners?|hik(e|es|ers|ing)|lifts?|cooks?|travels?|watch(es)?|reads?|yoga|pilates|barre|gym|fitness|running|gaming|gamers|outdoors?|camping|gardening|dogs?|cats?|pets?|baby|babies|sleep|skin|wellness routines?)\b/i,
  buy: /\b(price|priced|premium|budget|cheap|afford\w*|spend\w*|pay\w*|luxury|organic|natural|clean|non-toxic|quality|sustainab\w*|eco\w*|ingredients?|fragrance\w*|gifts?|gifting|subscri\w*|repeat|bulk|labels?|local\w*|handmade|deals?)\b/i,
} as const;
type Signal = keyof typeof SIGNALS;

const ASK: Record<Signal, string> = {
  who: "Who are they? An age range or life stage helps, for example “women 25 to 35” or “new parents”.",
  into: "What do they do or love outside of your product? This is what we match on most, for example “go to Pilates”, “have a dog” or “run trail races”.",
  buy: "What matters to them when they buy? For example “will pay more for quality”, “only buy organic” or “buy a lot of gifts”.",
};

export function covers(text: string): Record<Signal, boolean> {
  return { who: SIGNALS.who.test(text), into: SIGNALS.into.test(text), buy: SIGNALS.buy.test(text) };
}

/**
 * Catch applications that are too thin to match on, before spending a model call.
 * Returns specific follow-up questions (what's missing), not a generic "add more".
 * The model's own "enough detail" check backs this up for longer but still vague text.
 */
export function thinInputCheck(founder: FounderInput): { ok: true } | { ok: false; missing: string[] } {
  const n = founder.audience.trim().split(/\s+/).filter(Boolean).length;
  const has = covers(founder.audience);
  const vague = VAGUE_AUDIENCE.test(founder.audience) && n < 25;
  const noCategory = (!founder.category || founder.category === "Other") && n < 15;
  const signals = Object.values(has).filter(Boolean).length;
  const missing: string[] = [];

  if (vague) missing.push("“Everyone” doesn't give us enough to go on. Who buys from you most often?");
  for (const k of ["who", "into", "buy"] as Signal[]) if (!has[k]) missing.push(ASK[k]);
  if (noCategory) missing.push("What do you sell? We need this to rule out competitors.");

  if (n < 8 || signals < 2 || vague || noCategory) {
    if (n < 8) missing.push(`Right now it's ${n} word${n === 1 ? "" : "s"}. Aim for two or three sentences.`);
    return { ok: false, missing };
  }
  return { ok: true };
}

function sizeIndex(bucket?: string): number | null {
  if (!bucket) return null;
  const i = formOptions.monthlyOrders.indexOf(bucket);
  return i === -1 ? null : i;
}

function sameSite(a: string, b: string) {
  const host = (u: string) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
    } catch {
      return u.toLowerCase();
    }
  };
  return host(a) === host(b);
}

/**
 * Remove candidates a rule can rule out with certainty:
 * the founder's own brand, the same category (direct competitors) and big size gaps.
 */
export function filterCandidates(founder: FounderInput, pool: PoolBrand[]) {
  const kept: PoolBrand[] = [];
  const removed: RemovedCandidate[] = [];
  const founderSize = sizeIndex(founder.monthly_orders);

  for (const c of pool) {
    if (sameSite(founder.website, c.website) || founder.brand_name.trim().toLowerCase() === c.brand_name.toLowerCase()) {
      removed.push({ id: c.id, brand_name: c.brand_name, reason: "This is your own brand." });
      continue;
    }
    if (founder.category && founder.category !== "Other" && c.category === founder.category) {
      removed.push({ id: c.id, brand_name: c.brand_name, reason: `Same category (${c.category}), likely a competitor.` });
      continue;
    }
    const cSize = sizeIndex(c.monthly_orders);
    if (founderSize !== null && cSize !== null && Math.abs(founderSize - cSize) > MAX_SIZE_GAP) {
      removed.push({
        id: c.id,
        brand_name: c.brand_name,
        reason: `Size gap too big (${founder.monthly_orders} vs ${c.monthly_orders} orders/month).`,
      });
      continue;
    }
    kept.push(c);
  }

  return { kept, removed };
}

/** Lowercase, straighten quotes and collapse whitespace so quote checks aren't tripped by formatting. */
export function normalise(s: string) {
  return s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/[."',;:!?]+$/g, "")
    .replace(/^["']+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** True when the model's quote really appears in the source text (so the reason is grounded, not invented). */
export function quoteAppears(quote: string, source: string) {
  const q = normalise(quote);
  return q.length >= 3 && normalise(source).includes(q);
}

const EDGE = /^(and|or|but|to|the|a|an|of|with|for|who|that|they|they'll|their|in|on|at|is|are|than|buy|very|mostly)$/i;

/**
 * Keep a quote inside one sentence and drop dangling joining words or comma fragments at either end,
 * e.g. "follow wellness creators. They'll" -> "follow wellness creators". Peer review caught the cut-off version.
 */
export function tidyQuote(quote: string, keep?: string) {
  let s = quote.trim().replace(/^["“']+|["”']+$/g, "");
  const parts = s.split(/(?<=[.!?])\s+/).filter(Boolean);
  if (parts.length > 1) s = parts.reduce((a, b) => (b.split(" ").length > a.split(" ").length ? b : a));
  const w = s.split(/\s+/);
  const bad = (x: string) => EDGE.test(x.replace(/[.,;:!?]+$/, "")) || /^\d+[.,;:!?]*$/.test(x);
  while (w.length > 2 && bad(w[w.length - 1])) w.pop();
  while (w.length > 2 && bad(w[0])) w.shift();
  // Don't leave a lone word hanging off a trailing comma, unless it's the word the quote is about.
  const segs = w.join(" ").split(/,\s+/);
  while (segs.length > 1 && segs[segs.length - 1].split(" ").length <= 1 && !(keep && segs[segs.length - 1].toLowerCase().includes(keep))) segs.pop();
  return segs.join(", ").replace(/[,;:]+$/, "").replace(/[.!?]+$/, "");
}

/** Drop reasons whose quotes repeat or overlap an earlier one ("Trail runners" vs "Trail runners and hikers"). */
export function dedupeReasons<T extends { founder_quote: string; partner_quote: string }>(list: T[]): T[] {
  const out: T[] = [];
  for (const x of list) {
    const a = normalise(x.founder_quote), b = normalise(x.partner_quote);
    const dup = out.some((y) => {
      const c = normalise(y.founder_quote), d = normalise(y.partner_quote);
      return a.includes(c) || c.includes(a) || b.includes(d) || d.includes(b);
    });
    if (!dup) out.push(x);
  }
  return out;
}
