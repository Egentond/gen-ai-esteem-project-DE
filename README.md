# Loopedy Match

Loopedy matches small DTC brands with non-competing brands that already sell to the same customer, so they can run collabs (gift-with-purchase swaps, email cross-sells, joint giveaways) instead of both paying for ads to reach her.

**Intended user:** the founder of a small Shopify brand, roughly 100 to 2,000 orders a month, with nobody on the team working on partnerships.

This is my semester project for ESTM 60244. This README is the guide to the **Prototype Revision** milestone.

## Try it

**[Open the live prototype](https://claude.ai/artifact/2Lc7H5mE5YNC6EGaevFbgf)**. It runs in the browser, with nothing to install.

1. The form opens with the **Clear fit** test case filled in. Press **Find my matches**.
2. Watch the five steps run, then look at the partner brands, the label on each one (Strong fit, Possible fit, or Possible fit · general overlap only) and the quoted evidence behind it.
3. Try the other test cases at the top, or type your own brand. The checklist under the customer box shows what your description covers.
4. To rerun the evaluation, click **Run all evaluation cases** at the bottom of the page.

**Live AI vs Simulated.** The toggle at the top picks how the two AI steps run. **Live AI** uses a real Claude model and needs you to be signed in to claude.ai. The first run asks you to allow it. **Simulated** fakes those two steps with keyword matching (the Wizard of Oz version). If you aren't signed in, the page uses Simulated automatically and says so. Everything else is the same code in both modes.

## Demo video

**[Watch the draft demo on Google Drive](https://drive.google.com/file/d/11QQqoGpVjYGkjcw8WGnTZtnEJw_UWGpf/view?usp=sharing)** (viewing access for Emelia Hughes and Samuel Huang).

## Milestone documents

- **[Revision write-up](docs/revision.md):** what AI does and what's simulated, response to peer feedback, priority improvements, five test cases with before-and-after, what the evidence shows, risk response, limitations and next priorities.
- **[AI-use disclosure (draft)](docs/ai-use-disclosure.md)**
- [First working slice write-up](docs/first-working-slice.md), from the previous milestone.

## What changed in this revision

- **Fit labels you can trust.** "Strong fit" now needs a specific trait both customers share (Pilates, sensitive skin, trail running). General words like clean, wellness or gifts only give "Possible fit · general overlap only". A check in the code enforces this even if the model says otherwise.
- **Quotes stay inside one sentence**, so they no longer cut off mid-thought.
- **Clearer input.** A live checklist and word count under the customer box, plus specific follow-up questions when the description is too thin.
- **Live AI** for the two AI steps, which can also flag businesses Loopedy isn't built for, like a national restaurant chain.
- **Check before you reach out** on every match, "Not a fit" asks why, and the results explain who's in the partner pool.

## How it works

1. **Rule.** Is the customer description detailed enough? If not, ask exactly what's missing.
2. **AI.** Read the brand, and stop if Loopedy isn't built for this kind of business.
3. **Rule.** Remove the founder's own brand, same-category brands and big size gaps.
4. **AI.** Rate every remaining brand. Is it a competitor, what's the most specific thing both customers share, and how good is the fit?
5. **Check.** Drop any reason whose quotes aren't really in both applications, and lower any Strong fit that can't show a specific shared trait. Show the top three.

The 16 partner brands are made up for testing.

## Where things are in the code

| What | Where |
| --- | --- |
| **The running prototype** (all five steps, both modes, evaluation runner) | `prototype/index.html` |
| Evaluation cases and success criteria | `src/content/eval-cases.json` |
| Same pipeline in the Next.js app | `src/lib/matching/index.ts` |
| Input check, quote tidying, competitor and size rules, evidence check | `src/lib/matching/rules.ts` |
| Prompts for the real model | `src/lib/matching/llm.ts` |
| Wizard of Oz stand-in for the two AI steps | `src/lib/matching/wizard.ts` |
| The 16 sample partner brands | `src/content/sample-brands.ts` |
| Run the evaluation cases against the Next.js code | `scripts/eval.ts` |
| Match page in the Next.js app | `src/app/match/`, `src/components/match-client.tsx` |
| Where Interested and Skip choices are stored (Next.js app) | `supabase/schema.sql` (`match_feedback` table) |

The live prototype is a single HTML page hosted as a Claude artifact, so it runs for anyone with the link. The Next.js app (TypeScript, Tailwind, Zod, Supabase, Anthropic SDK) is where the full product would be built. It also holds the Loopedy landing page that collects brand applications.
