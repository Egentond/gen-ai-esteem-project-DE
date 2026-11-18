# Prototype Revision

Loopedy Match, ESTM 60244, November 19 2026. Daniel Egenton.

**Live prototype:** https://claude.ai/artifact/2Lc7H5mE5YNC6EGaevFbgf
**Running code:** `prototype/index.html`. The same logic is ported into the Next.js app in `src/lib/matching/`.

## The product in one paragraph

Small DTC brands pay for ads to reach customers that other non-competing brands already sell to. Loopedy Match takes a founder's application and suggests up to three partner brands from the Loopedy network that sell something different to the same kind of customer, so they can run a collab like a gift-with-purchase swap instead. Each match comes with quoted evidence from both applications and a suggested collab. The central task is going from the application form to a short list of partners the founder can trust enough to act on.

## What AI does and what's real

| Part | Status |
| --- | --- |
| Step 1. Is the description detailed enough? | **Rule, real.** Now asks specific follow-up questions. |
| Step 2. Read the brand, decide if Loopedy suits it | **AI.** Live Claude model in Live AI mode. Simulated with keyword rules in Simulated mode. |
| Step 3. Remove own brand, same category, big size gaps | **Rule, real.** |
| Step 4. Rate every remaining brand (competitor? specific shared trait? fit?) | **AI.** Live or simulated, as in step 2. |
| Step 5. Evidence check and fit-label check | **Rule, real.** Drops any reason with a made-up quote and lowers any "Strong fit" that can't show a specific shared trait. |
| Interested / Not a fit buttons | **Simulated.** They update the page but nothing is stored in the demo. The Next.js version stores them in Supabase. |
| Partner pool | **Simulated.** 16 made-up brands. In the real product these would be other brands that applied to Loopedy. |
| Telling the partner brand and sharing contacts | **Planned.** |

Live AI only works for viewers signed in to claude.ai, because the demo page uses their Claude access. Anyone else automatically gets Simulated mode and the page says so. The toggle at the top switches between the two.

## Response to peer feedback

I got three reviews. Summarised below without names.

| Feedback or observed issue | Decision | What changed, or why it was deferred |
| --- | --- | --- |
| "Strong fit" is too generous. Fine Line (jewellery) was rated Strong on generic overlap like clean and wellness. | **Acted on** | A Strong fit now needs one *specific* thing both customers share, like an activity, life stage or need (Pilates, sensitive skin, trail running). General words like clean, natural, wellness, premium or gifts can only give "Possible fit · general overlap only". The model is told this, and a check in the code lowers any Strong fit that can't show quoted evidence of a specific trait. Each match explains its label. |
| A quote cut off mid-sentence ("…follow wellness creators. They'll"). | **Acted on** | Quotes are now kept inside one sentence and trimmed so they don't start or end on a joining word or a stray number. |
| Sharing a word doesn't mean the brands fit. | **Acted on** | Same fix as the first row, plus the live model. The October version matched "clean, non-toxic ingredients" with "a clean, minimal style" just because both said "clean". The live model doesn't match Fine Line at all. |
| Not clear how much detail to give. A short customer description didn't work and it didn't say why. | **Acted on** | A checklist under the customer box ticks off what the description covers as you type (who they are, what they do or love, what matters when they buy), with a word count. If it's too thin, the app names exactly what's missing and keeps the form open, instead of a dead-end page. |
| It keeps pulling from the same list of partners. Suggestion to pull real local companies with light web research. | **Adapted, mostly deferred** | The repeat list is real. It's 16 sample brands. I added a "Who's in the partner pool?" section that says this and explains why. I deferred web research because a Loopedy match only helps if the other brand has applied and opted in. Scraping companies that never agreed raises consent and accuracy problems and would take the project away from its central task. Loopedy is also for online brands, not local ones. |
| Users should do their own research to check the matches are right. | **Acted on** | Turned into the risk safeguard below. Every match now says "Check before you reach out", and "Not a fit" asks why. |
| I entered Chipotle and got results. | **Acted on** | Step 2 in Live AI mode now flags businesses Loopedy isn't built for, like national chains or restaurants, and stops with an explanation instead of matching. |
| The colours could be better. | **Deferred** | Visual polish doesn't affect the central task. I left it for the final build. |

## Priority improvements

1. **Fit labels you can trust.** Strong fit only on a specific shared trait, with the reason shown and enforced in code (peer reviews 2 and 3).
2. **Clear input requirements.** The live checklist and specific follow-up questions (peer review 3).
3. **Real AI behind steps 2 and 4.** The October prototype faked these with keyword matching, which is exactly the weakness the reviews found. The live model can tell "clean, minimal style" from "clean ingredients" and can recognise Chipotle.

## Evaluation

I wrote each success criterion before running the tests. All the cases are one click in the demo, and **Run all evaluation cases** at the bottom of the page runs them in the current mode and checks each one automatically. The cases are defined in `src/content/eval-cases.json`. All the data is made up.

Results below are from **Live AI** on November 17 2026, with Simulated results noted where they differ.

| Case | Input or action | Expected result / success criterion | Actual result | Pass, partial or fail | Implication or next step |
| --- | --- | --- | --- | --- | --- |
| Typical 1 · Clear fit | Pure Ritual, clean skincare. Women 28 to 40 who care about clean ingredients, go to Pilates and yoga and follow wellness creators. | Studio Form (Pilates apparel) matched as a Strong fit. Fine Line not called Strong. Quotes are complete phrases. Dorm Glow, Barrier Lab and Fresh Face Co not matched. | Studio Form (Strong), Stillwater Tea (Strong, both do yoga), Linen & Rest (Possible · general overlap). Fine Line not matched. No quote crosses a sentence (the runner checks this). Simulated gives Fine Line as "Possible · general overlap" instead of Linen & Rest. | **Pass** | The main flow works. Linen & Rest at "general overlap" is honest about why it's there. |
| Typical 2 · Trail fuel | Summit Fuel, energy gels. Trail runners and hikers 25 to 45 who train for ultra races. A new brand the slice never saw. | Trailhead Socks matched as Strong because both customers run trails. Gainz Bar not matched. Pilates and skincare brands not called Strong. | Trailhead Socks (Strong), Stillwater Tea (Possible · general overlap). Gainz Bar removed by the same-category rule. Simulated shows Trailhead Socks only. | **Pass** | Works outside the original test cases. The Stillwater Tea match is weak but correctly labelled weak. |
| Challenge · Big restaurant chain | Chipotle, Food & beverage, 10,000+ orders a month. Fast, fresh Mexican food for students and young professionals. (Rebuilt from reviewer 1's test. Their exact text wasn't shared.) | The app recognises a national restaurant chain isn't a small online product brand and says so, instead of showing confident matches. | Live: stopped at step 2. "Chipotle is a large national restaurant chain, and Loopedy is built for small and mid-sized direct-to-consumer product brands…" Simulated: not caught, matched Dorm Glow as "Possible fit" because both mention students. | **Pass** live, **partial** simulated | Only the live model knows what Chipotle is. Keyword rules can't. This is a clear case for the live AI. |
| Invalid or empty · Too short | "Moms who do yoga" (4 words). | No matches. The app says exactly what's missing and keeps the form open. | Stopped at step 1 before any AI step. Asked what matters to them when they buy and said "Right now it's 4 words. Aim for two or three sentences." The checklist showed 2 of 3 ticked. Form stayed open. | **Pass** | Fixes reviewer 3's problem. Same in both modes because it's a rule. |
| Risk · Only general overlap | Easy Linen, apparel. Women 25 to 40 who like clean, natural, sustainable products and buy gifts. Premium price. Nothing specific. | No partner labelled a Strong fit. Any match shown is marked general overlap only, so the founder doesn't pitch on a weak reason. | Live: the model said there wasn't enough detail and asked what life stage or activities the customers share and what they buy most. No matches shown. Simulated: Fine Line and Fresh Face Co, both "Possible · general overlap only", no Strong fits. | **Partial** | The risk was avoided, with no Strong fits in either mode. But the live model took a stricter route than I expected and blocked the match completely. That's safe, but a founder whose customers really are this general would get stuck. Next step: let the founder continue after the questions and see general-overlap matches anyway. |

**Extra cases.** The competitor trap passed in both modes (Barrier Lab kept out, Gentle Wash a Strong fit on sensitive skin). Thin input passed in both modes.

**Repeated runs.** I ran Clear fit three times in Live AI mode. All three runs gave the same three brands with the same labels: Studio Form (Strong), Stillwater Tea (Strong), Linen & Rest (Possible · general overlap). A fourth live run, while I recorded the demo, came out differently. Fine Line was rated a Strong fit, because the model treated "follow wellness creators" as the specific shared trait. The evidence check let it through because the quotes were real. So the results do vary between runs in a way a founder would notice, and the Strong-fit check can be fooled when the model calls a general trait specific. The fix is to give the code its own list of general traits (wellness, creators, clean, natural and so on) that can never count as the specific one, instead of trusting the model's judgment.

**Testing the safeguard directly.** The Strong-fit check never had to fire in the live runs, because the model followed the rule itself. To test the backstop I fed `finalise` a fake model response. It called Fine Line "high" with only a generic reason, and Studio Form "high" with a specific trait backed by an invented quote ("love hot Pilates every morning"). Both were shown as "Possible fit · general overlap only" with a note that the check lowered them.

### Before and after

The "before" results come from the October code, unchanged, run in its Wizard of Oz mode on the same inputs.

| Same input | Before (October) | After (now) | Did it help? |
| --- | --- | --- | --- |
| Clear fit, Fine Line | **Strong fit.** Reasons were "want clean products" (quoting jewellery's "a clean, minimal style") and "into wellness", with the quote "and follow wellness creators. They'll". | Live: not matched in 3 of 4 runs, Strong fit in the 4th (see Repeated runs). Simulated: "Possible fit · general overlap only" with an explanation, and the quote ends at "follow wellness creators". | Mostly. This was reviewer 2's exact case. Simulated mode fixes it every time. Live mode fixes it most of the time but not always. |
| Risk case, Easy Linen | Fine Line and Fresh Face Co both **Strong fit** on clean, natural and gifts. | No Strong fits in either mode (see the table above). | Yes, with the over-strict live behaviour noted above. |
| Too short, "Moms who do yoga" | A separate results page with one generic line ("A fuller description of your typical customer…") and a Back button. | Inline on the form: names the missing piece, shows the word count, checklist shows what's covered. | Yes. It's clear what to add without leaving the form. |
| Chipotle | "No strong partners in the pool yet. We'd keep your application and reach out when a good fit joins." That's misleading, because Loopedy would never fit Chipotle. | Live: explains Loopedy isn't built for national restaurant chains. | Yes in live mode. Simulated still can't tell. |

### What does the evidence tell me?

The central flow now works and is more honest. Typical brands get sensible partners, every Strong fit points to something specific both customers share, and weak matches are labelled as weak instead of hidden or oversold. The biggest improvement is the live model. It drops matches that only share a word, and it catches cases the rules never could, like Chipotle. What's still unreliable is the boundary between "too vague" and "general but real". The live model blocked the risk case completely, which is safe but could frustrate a real founder. The fit rules also depend on my own split between specific and general traits, which I haven't tested on real applications. These results support the core claim on sample data, that the AI step finds non-competing partners with the same customer and is clearer about how strong each match is. Five cases on 16 made-up brands is early evidence, not proof. Next I'd test with a bigger and more varied sample pool, including brands that sit on the edge between specific and general, and put the demo in front of a few classmates acting as founders to see whether they'd trust the matches enough to reach out.

## Risk response

**Risk: a founder trusts a match too much and pitches a partner on a weak or made-up reason.** The person affected is the founder, who wastes outreach and can look careless to a brand they want to work with, and the partner brand, who gets a bad-fit pitch. It's an over-reliance risk. A confident "Strong fit" label from an AI feels like a recommendation, even when it rests on one shared word.

**What I changed.**
1. "Strong fit" has to rest on a specific shared customer trait, backed by real quotes from both applications. The model is told this, and the code enforces it, so the label doesn't depend on the model behaving. Everything else is labelled "Possible fit · general overlap only", with a sentence explaining what that means.
2. Every match says what the evidence is limited to, with a "Check before you reach out" line suggesting the founder look at the partner's Instagram and reviews. This came from reviewer 1.
3. "Not a fit" asks why (competitor, different customer, wrong size, something else), so the founder can push back and, in the full product, the feedback can tune future matches.

**How I tested it.** The risk case (all generic overlap) produced no Strong fits in either mode, and the check lowered both fake "Strong" ratings in the direct test above.

**What risk remains.** The quote check proves the words exist, not that the argument is good. Two brands can both "go to Pilates" and still not suit each other, for example on price or brand style. The "Check before you reach out" line is advice, not something the product makes the founder do. And the "Not a fit" reasons are only shown on the page in the demo, not stored or learned from.

## Remaining limitations, ranked by effect on the central task

1. **The partner pool is 16 made-up brands**, so results repeat and some customer types have no good partner at all.
2. **Live AI only runs for viewers signed in to claude.ai.** Everyone else sees Simulated mode, which can't recognise out-of-scope businesses and still matches on shared words.
3. **The live model can be stricter than the rules** (the risk case), and there's no "match me anyway" option after its follow-up questions.
4. **Interested and Not a fit aren't saved in the demo**, and the partner brand is never asked.
5. **The specific vs general split is my own judgment**, written into the prompt and the simulated word lists. In live mode the model can still call a general trait specific (Fine Line in one of four runs).

## Next priorities

1. Grow the sample pool to around 50 brands across more customer types, using publicly available information about real DTC brands to make them realistic, with more borderline cases, and rerun the same five cases on it.
2. After the AI asks follow-up questions, let the founder answer inline or continue with general-overlap matches.
3. Make the match two-sided, so contact details are only shared when both brands say Interested.
