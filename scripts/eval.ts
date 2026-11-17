/**
 * Runs the evaluation cases (src/content/eval-cases.json) through the Next.js matching pipeline.
 *   npx tsx scripts/eval.ts            (real model if ANTHROPIC_API_KEY is set, otherwise Wizard of Oz)
 *   LOOPEDY_WIZARD=1 npx tsx scripts/eval.ts
 */
import cases from "../src/content/eval-cases.json";
import { findMatches } from "../src/lib/matching";

(async () => {
  for (const t of cases) {
    const f = {
      contact_name: "Test",
      email: "test@loopedy.example",
      role: "Founder / co-founder",
      ...t.founder,
      website: "https://" + t.founder.website,
      monthly_orders: t.founder.monthly_orders || undefined,
    } as Parameters<typeof findMatches>[0];
    const r = await findMatches(f);
    console.log(`\n## ${t.slot} · ${t.name}`);
    if (r.status === "ok") {
      for (const m of r.matches) {
        console.log(`- ${m.brand_name} [${m.label}]${m.downgraded ? " (lowered by evidence check)" : ""}`);
        for (const x of m.reasons) console.log(`    ${x.point} | you: "${x.founder_quote}" | them: "${x.partner_quote}"`);
      }
      if (!r.matches.length) console.log("- no matches");
    } else if (r.status === "needs_detail") console.log(`needs detail (${r.caughtBy}):`, r.missing.join(" | "));
    else if (r.status === "out_of_scope") console.log("out of scope:", r.note);
    else console.log(r.status, r.message);
  }
})();
