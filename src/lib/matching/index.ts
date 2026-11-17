import { samplePool, type PoolBrand } from "@/content/sample-brands";
import type Anthropic from "@anthropic-ai/sdk";
import { getClient, profileBrand, rankCandidates, MODEL, type BrandProfile } from "./llm";
import { WIZARD_LABEL, wizardOn, wizardProfile, wizardRank } from "./wizard";
import { filterCandidates, quoteAppears, thinInputCheck, tidyQuote, dedupeReasons, type FounderInput, type RemovedCandidate } from "./rules";

export type Match = {
  id: string;
  brand_name: string;
  website: string;
  category: string;
  product: string;
  fit: "high" | "medium";
  /** "Strong fit", "Possible fit" or "Possible fit · general overlap only" */
  label: string;
  /** True when the model said "high" but the evidence check couldn't confirm a specific shared trait. */
  downgraded: boolean;
  reasons: { point: string; founder_quote: string; partner_quote: string }[];
  suggested_format: string;
  format_why: string;
};

export type MatchResult =
  | { status: "needs_detail"; missing: string[]; caughtBy: "rules" | "model" }
  | { status: "out_of_scope"; note: string }
  | {
      status: "ok";
      profile: BrandProfile;
      matches: Match[];
      removedByRules: RemovedCandidate[];
      removedByModel: RemovedCandidate[];
      model: string;
      ms: number;
    }
  | { status: "error"; message: string };

const MAX_MATCHES = 3;
const fitRank = { high: 0, medium: 1, low: 2 } as const;

/**
 * The whole slice: rules check → model profile → rules filter → model ranking → evidence check → top 3.
 */
export async function findMatches(
  founder: FounderInput,
  pool: PoolBrand[] = samplePool,
  client: Anthropic | null = wizardOn() ? null : getClient(),
): Promise<MatchResult> {
  const started = Date.now();

  // 1. Too thin to match? Ask for more instead of guessing. No model call needed.
  const thin = thinInputCheck(founder);
  if (!thin.ok) return { status: "needs_detail", missing: thin.missing, caughtBy: "rules" };

  // No client means Wizard of Oz mode: the two model steps are simulated, the rest is real.
  const ai = client;
  const modelLabel = ai ? MODEL : WIZARD_LABEL;

  try {
    // 2. Profile the founder's brand. The model can also say "not enough detail".
    const profile = ai ? await profileBrand(ai, founder) : await wizardProfile(founder);
    if (!profile.in_scope) return { status: "out_of_scope", note: profile.scope_note };
    if (!profile.enough_detail) {
      return { status: "needs_detail", missing: profile.missing.length ? profile.missing : ["More about who your customer is."], caughtBy: "model" };
    }

    // 3. Rules remove own brand, same category and big size gaps.
    const { kept, removed: removedByRules } = filterCandidates(founder, pool);
    if (kept.length === 0) {
      return { status: "ok", profile, matches: [], removedByRules, removedByModel: [], model: modelLabel, ms: Date.now() - started };
    }

    // 4. Model rates every remaining candidate.
    const ranked = ai ? await rankCandidates(ai, founder, profile, kept) : await wizardRank(founder, kept);

    // 5. Keep only non-competing, medium-or-better matches whose reasons quote real text.
    const byId = new Map(kept.map((c) => [c.id, c]));
    const founderText = [founder.audience, founder.dream_partner ?? ""].join(" ");
    const removedByModel: RemovedCandidate[] = [];
    const matches: Match[] = [];

    for (const r of ranked.candidates) {
      const c = byId.get(r.id);
      if (!c) continue; // model invented an id
      if (r.competes) {
        removedByModel.push({ id: c.id, brand_name: c.brand_name, reason: `Competitor: ${r.competes_reason}` });
        continue;
      }
      if (r.fit === "low") continue;

      const partnerText = `${c.audience} ${c.product}`;
      const tidy = (x: { point: string; founder_quote: string; partner_quote: string }) => ({
        ...x,
        founder_quote: tidyQuote(x.founder_quote),
        partner_quote: tidyQuote(x.partner_quote),
      });
      const real = (x: { founder_quote: string; partner_quote: string } | null) =>
        !!x && quoteAppears(x.founder_quote, founderText) && quoteAppears(x.partner_quote, partnerText);
      const specific = r.specific ? tidy(r.specific) : null;
      const specificOk = real(specific);
      const grounded = r.reasons.map(tidy).filter(real);
      if (!specificOk && grounded.length === 0) {
        removedByModel.push({ id: c.id, brand_name: c.brand_name, reason: "Dropped: none of the model's reasons quoted the applications accurately." });
        continue;
      }

      // Safeguard: "Strong fit" must rest on a specific shared trait backed by real quotes.
      // If the model says high but can't show one, lower it instead of trusting the label.
      const fit = r.fit === "high" && !specificOk ? "medium" : r.fit;
      const label = fit === "high" ? "Strong fit" : specificOk ? "Possible fit" : "Possible fit · general overlap only";

      matches.push({
        id: c.id,
        brand_name: c.brand_name,
        website: c.website,
        category: c.category,
        product: c.product,
        fit,
        label,
        downgraded: fit !== r.fit,
        reasons: dedupeReasons(specificOk && specific ? [specific, ...grounded] : grounded).slice(0, 3),
        suggested_format: r.suggested_format,
        format_why: r.format_why,
      });
    }

    matches.sort((a, b) => fitRank[a.fit] - fitRank[b.fit] || b.reasons.length - a.reasons.length);

    return {
      status: "ok",
      profile,
      matches: matches.slice(0, MAX_MATCHES),
      removedByRules,
      removedByModel,
      model: modelLabel,
      ms: Date.now() - started,
    };
  } catch (err) {
    console.error("[loopedy] Matching failed:", err);
    return { status: "error", message: "Matching failed on our side. Please try again in a moment." };
  }
}
