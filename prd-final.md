# Loopedy Match · Final Product Requirements Document

Daniel Egenton

---

**Live prototype:** https://claude.ai/artifact/2Lc7H5mE5YNC6EGaevFbgf (running code: `prototype/index.html`)
This document describes the prototype submitted at the Prototype Revision checkpoint (November 19, 2026). Anything marked *Planned* is not in the submitted prototype yet.

---

## 1. Problem and primary user

**Primary user.** The founder of a small Shopify brand doing roughly 100 to 2,000 orders a month, with nobody on the team working specifically on partnerships yet. Usually the founder of this small DTC brand wears multiple hats. They are usually the person running marketing, customer service and many other parts of the business.

**Need.** Paid ads keep getting more expensive, and a small brand is often paying to reach a customer that another, non-competing brand already sells to. A Pilates apparel brand and a clean skincare brand might share the same 30-year-old customer, but neither founder knows that the other exists, and finding a good partner by hand would take hours of scrolling Instagram and cold DMs with no way to tell which brands actually share your customer.

**Context.** Collabs between small brands (a gift-with-purchase swap, an email cross-sell, a joint giveaway) are cheap to run and well understood by DTC founders. The hard part is finding the right partner and having a reason to trust the fit before reaching out to them.

**Intended benefit.** The founder describes their brand and customer once and gets up to three partner brands that sell something different to the same kind of customer, each with quoted evidence and a suggested collab, so they can decide quickly whether to reach out.

## 2. Central user journey

| Step | What the founder does | How the product responds | What they get |
| --- | --- | --- | --- |
| 1 | Fills in brand name, category, monthly orders, a two-to-three sentence customer description and preferred collab formats | A live checklist under the customer box ticks off what the description covers (who they are, what they do or love, what matters when they buy), with a word count | Knows how much detail is enough before submitting |
| 2 | Presses **Find my matches** | Five steps run on screen. If the description is too thin, the app names what's missing and keeps the form open. If the business isn't one Loopedy is built for (e.g. a national restaurant chain), it says so and stops | Either a specific fix, a clear "not for you", or matches |
| 3 | Reads the results | Up to three partner brands, each labelled **Strong fit**, **Possible fit**, or **Possible fit · general overlap only**, with a sentence explaining the label, quotes from both applications, a suggested collab and a "Check before you reach out" line | A short list they can act on, and an honest sense of how strong each match is |
| 4 | Clicks **Interested** or **Not a fit** | "Not a fit" asks why (competitor, different customer, wrong size, something else) | Feedback on the match (shown on the page only in the demo) |

## 3. Features and status

| Feature | Status | Notes |
| --- | --- | --- |
| Application form, input checklist, word count | **Functional** | Real code |
| Step 1: thin-input rule with specific follow-up questions | **Functional** | Rule, same in both modes |
| Step 2: AI reads the brand and decides if Loopedy suits it | **Functional (Live AI)** / **Simulated** | Live Claude model for viewers signed in to claude.ai; keyword rules otherwise |
| Step 3: remove own brand, same category, big size gaps | **Functional** | Rule |
| Step 4: AI rates each candidate (competitor? specific shared trait? fit?) | **Functional (Live AI)** / **Simulated** | As step 2 |
| Step 5: evidence check and Strong-fit check | **Functional** | Drops reasons whose quotes aren't really in both applications; lowers any Strong fit without a specific shared trait |
| Live AI / Simulated toggle, automatic fallback | **Functional** | Page says which mode ran |
| In-page evaluation runner | **Functional** | Runs all seven cases and checks each against its criterion |
| Partner pool | **Simulated** | 16 made-up brands, explained in a "Who's in the partner pool?" section |
| Interested / Not a fit | **Partial** | Updates the page; not stored in the demo. The Next.js version writes to a Supabase `match_feedback` table |
| Landing page that collects applications | **Partial** | Built in the Next.js app; not deployed, no real applicants |
| Telling the partner brand, mutual opt-in, sharing contacts | **Planned** | |
| "Continue anyway" after follow-up questions | **Planned** | |
| Matching real applications against each other | **Planned** | |

## 4. AI role

| | |
| --- | --- |
| **Task** | Read a founder's application, decide whether Loopedy suits them, then rate each candidate partner for competition and customer overlap |
| **Inputs** | The founder's category, size, customer description and collab formats; the candidate brands left after the rules |
| **Outputs** | A short brand profile (or follow-up questions, or an out-of-scope note). For each candidate: competes or not, the most specific shared customer trait (or none), a fit rating, quotes from both applications, a suggested collab |
| **Place in the flow** | Steps 2 and 4 of five. Rules run before and after each AI step, and the final check is code, not the model |
| **Intended value** | Telling a real customer overlap ("both customers go to Pilates") from a shared word ("clean ingredients" vs "a clean, minimal style"), and spotting competitors who filed under a different category |
| **User control** | The founder writes the only input, sees the reason and the quotes behind every label, is told to check before reaching out, and can reject a match with a reason. Simulated mode can be chosen at any time |

**Why AI rather than rules, search or templates.** Matching depends on meaning, not keywords. The October Wizard of Oz version used keyword overlap and rated a jewellery brand a Strong fit for a skincare brand because both said "clean". Rules also can't catch a competitor that describes the same product in different words (Barrier Lab, a sensitive-skin serum brand filed under "Beauty & cosmetics"), and they can't tell that Chipotle is a national restaurant chain. Search would find brands, not brands whose customers overlap and who have agreed to collab. Templates could suggest a collab format but not judge the fit. In testing, the live model caught the hidden competitor and Chipotle, and left out the jewellery brand in three of four runs.

## 5. Implementation overview

```
Founder's browser
  └─ prototype/index.html (single page, hosted as a Claude artifact)
       ├─ Form + checklist ............................ HTML/JS
       ├─ Step 1 thin-input rule ...................... JS
       ├─ Step 2 profile ........ Live: Claude model via the artifact's built-in model access
       │                          Simulated: keyword + category word lists
       ├─ Step 3 category/size rules .................. JS
       ├─ Step 4 rate candidates ... Live or Simulated, as step 2
       ├─ Step 5 evidence + Strong-fit check .......... JS
       └─ 16 sample brands, 7 evaluation cases ........ embedded JSON
```

- **Interface:** one HTML page, no install. Anyone with the link can use it.
- **Data:** 16 made-up brands and seven evaluation cases embedded in the page (also in `src/content/`). No real brand or personal data.
- **Connected model:** in Live AI mode, steps 2 and 4 call a Claude model through the artifact's built-in model access, which uses the viewer's own claude.ai sign-in. The prompts are `LIVE.profile` and `LIVE.rank` in `prototype/index.html`.
- **How the simulation works:** Simulated mode replaces steps 2 and 4 with keyword overlap and a list of product words per category. Every other step is the same code.
- **Fuller build:** the same pipeline is ported to a Next.js app (TypeScript, Zod, Supabase, Anthropic SDK) in `src/lib/matching/`, with a landing page that would collect applications. It isn't deployed.
- **Manual steps:** none for the founder. Building the sample pool and writing the success criteria were done by hand.

## 6. Evidence and decisions

Full evidence: [test table and results](docs/revision.md#evaluation), [response to peer feedback](docs/revision.md#response-to-peer-feedback), [before-and-after comparison](docs/revision.md#before-and-after). Results below are from Live AI on November 17, 2026, against criteria written before testing.

**Finding 1: "Strong fit" was too easy to get.** Two reviewers noticed a jewellery brand was rated a Strong fit for a skincare brand just because both used words like "clean" and "wellness". Change: a Strong fit now needs something specific both customers share (like Pilates or sensitive skin), backed by quotes from both applications. If the AI breaks this rule, the code lowers the label. Evidence: a test brand with only general words got no Strong fits, and when I gave the code check two fake Strong ratings, it lowered both.

**Finding 2: the real AI handles cases that keyword rules can't.** A reviewer entered Chipotle and still got results. When I retested it, the simulated version matched Chipotle with a student candle brand because both mentioned students. *Change:* the live AI model is now the default, with the simulated version as a backup. *Evidence:* the live AI recognised Chipotle as a big restaurant chain and stopped with an explanation. It also correctly left out the jewellery brand in three of four runs.

**Finding 3: short descriptions led to a dead end.** A reviewer's short customer description didn't work, and the app didn't say why. *Change:* a checklist under the description box now shows what's covered, and the app asks for exactly what's missing. *Evidence:* "Moms who do yoga" now stops early, says what to add, and keeps the form open, in both modes.

**What the evidence supports.** On sample data, the app finds partners that don't compete but share the same customer, and it's honest about how strong each match is. Four of the five main tests passed with the live AI, and the two extra tests passed in both modes.

**What's still uncertain.**
- *Consistency.* The main test gave the same results in three live runs. In a fourth, the AI rated the jewellery brand a Strong fit by treating "follow wellness creators" as specific. The code check didn't catch it because the quotes were real.
- *How vague is too vague.* For a brand with only general customer details, the live AI refused to match at all. That's safe, but a founder whose customers really are that broad would get stuck.
- *Small test.* This is 7 tests on 16 made-up brands, judged by me, and no real founder has used it. The simulated results show what the user sees, not how well the AI performs.

## 7. Limitations and next priorities

**Supported uses.** Small online product brands that describe their customer in two or three sentences. Matches come from the 16 sample brands. Each of the seven test cases is one click at the top of the page. Live AI needs a claude.ai sign-in.

**Known limitations, most important first.**
1. There are only 16 made-up partner brands, so results repeat and some customers have no good match.
2. Viewers who aren't signed in get the simulated version, which can't spot businesses Loopedy isn't built for.
3. The live AI can be too strict, and there's no "match me anyway" option.
4. Feedback isn't saved in the demo, and the partner brand is never asked.
5. What counts as "specific" vs "general" is my own judgment, and the AI can still get it wrong.
6. Every candidate is rated in one AI request. That works for 16 brands but not hundreds.

**Most valuable next step.** Add a fixed list of general words (wellness, clean, natural, gifts) that can never count as a specific shared trait, so the AI can't be fooled the way it was in the fourth run. Then grow the sample pool to about 50 brands based on real DTC brands and rerun each test several times to check consistency. After that, add a "continue anyway" option and let both brands opt in before connecting.
