# AI-use disclosure

Loopedy Match, ESTM 60244. Daniel Egenton. Covers Problem Framing, the First Working Slice, the Prototype Revision and the Final Project.

## Tools used

- **Claude - chat.** I provided it with the context of each assignment and what requirements were needed at each milestone copied from the Notion page to help keep me on track throughout and make sure that I was submitting each required item. It helped me write a lot of the code for each milestone whilst explaining in detail each new code block that was added to make sure that I understood the changes.
- **Claude - inside the product.** In Live AI mode in my app, steps 2 and 4 of the matching pipeline call a Claude model through the demo page's built-in model access. The Next.js version uses the Anthropic API (`claude-sonnet-5-5` by default) when an API key is set.

## How AI helped with development

- **Code.** Wrote most of the code to my specifications: the five-step pipeline, the Wizard of Oz stand-in, Live AI mode with fallback, the input checklist, the fit-label check and the in-page evaluation runner. It also ported the logic to the Next.js app.
- **Testing.** Ran the October code unchanged on the new inputs, so the before-and-after comparison was real, and built the runner that checks each case against my criteria.
- **Drafting and review.** For the README, `docs/revision.md` and this disclosure, Claude drafted from my notes, test results and decisions, and I rewrote parts in my own words. For the final submission, Claude drafted `prd-final.md`, and `implementation-ethics.md` from my notes and my checkpoint materials on GitHub. I expanded on the descriptions, edited and fact-checked them against my test results and the product specifications from the previous checkpoint.

## Representative prompts

- Pasting my three peer reviews to clearly understand the issues they raised and what my priorities should be for the next submission. I then chose the decisions: make the live model the default with keyword mode as a fallback, and add a code check so "Strong fit" needs a specific shared trait.
- "the readme should not tell the user how to download and run locally that is out of scope. We just want them to use the working up and running prototype that is linked in the browser."
- Correcting the next-step recommendation: I pointed out that the landing page isn't live and the class doesn't expect real customers or traction, so the next step had to be a bigger sample pool rather than a real waitlist.

## Where my judgment mattered

- **Rejected:** Claude's first README included "run it locally" setup instructions. I cut them because graders should use the live link that lets them run and interact with the app in their own browser.
- **Corrected:** Claude proposed matching real applications from a Loopedy waitlist as the next step. There is no live waitlist and the course doesn't expect real customers, so I replaced it with building a bigger sample pool from public information about real DTC brands.
- **Narrowed:** When Claude proposed improvements after peer review, I limited the revision to the three that affected the central task (trustworthy labels, clearer input and live AI) and deferred visual polish.
- **Kept out of scope:** A peer reviewer suggested pulling real local companies from the web to grow the partner pool. I decided against it, because a Loopedy match only helps if both brands have opted in, and scraping brands that never agreed raises consent and accuracy problems.

## How I checked the work

- Ran the five evaluation cases plus two extras in both modes and compared them to the success criteria I set before testing. Results are in `docs/revision.md`.
- Ran the October version on the same inputs to make sure the before-and-after comparison is real, not remembered.
- Checked that the demo page and the Next.js code give the same simulated results on every case.
- Read every quote shown in the results against the brand descriptions, because the whole point of the evidence check is that quotes are real.

## AI inside the product

| | |
| --- | --- |
| **Task** | Read a founder's application, decide whether Loopedy suits them, and rate each candidate partner for competition and customer overlap |
| **Input** | Category, size, customer description and collab formats, plus the candidates left after the rules |
| **Output** | A brand profile (or follow-up questions, or an out-of-scope note), then for each candidate: competes or not, the most specific shared trait, a fit rating, quotes and a suggested collab |
| **Status** | Live Claude model for viewers signed in to claude.ai. Simulated with keyword matching otherwise. The rules, quote check and fit-label check are real code in both modes |

The prompts the product sends to the model are in `prototype/index.html` (`LIVE.profile` and `LIVE.rank`) and `src/lib/matching/llm.ts`.
