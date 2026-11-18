# AI-use disclosure (draft)

Prototype Revision milestone, ESTM 60244. This builds on the AI-use record from Problem Framing and the First Working Slice.

## Tools used

- **Claude (Anthropic), in the Claude app.** My main build and writing partner across all three milestones. It read the class Notion brief and my repo, wrote and edited most of the code, ran the tests and drafted the docs.
- **Claude, inside the product.** In Live AI mode, steps 2 and 4 of the matching pipeline call a Claude model through the demo page's built-in model access. The Next.js version uses the Anthropic API (`claude-sonnet-5-5` by default) when an API key is set.

## How AI helped with development

- **Code.** Claude wrote the five-step matching pipeline in the first slice and, in this round, the Live AI mode, the input checklist, the stricter fit labels, the quote tidying and the evaluation runner. It ported the same logic into the Next.js code in `src/lib/matching/`.
- **Testing.** Claude ran the October code unchanged on the new test inputs to get honest "before" results, then built the in-page evaluation runner that checks each case against its success criterion automatically.
- **Writing.** Claude drafted this file, `docs/revision.md` and the README from my notes and the peer feedback. I rewrote parts in my own words.
- **Design.** Claude suggested turning reviewer 1's "do your own research" comment into the "Check before you reach out" line on every match.

## Representative prompts

These are real prompts from my chats, lightly trimmed.

1. **"Can you help me with this next assignment please"** plus the Notion link. Claude read the brief, my repo and the live demo, then listed the deliverables and asked me for my peer feedback instead of guessing at it.
2. **Pasting my three peer reviews.** Claude mapped each review to a decision (acted on, adapted or deferred). It proposed making the live model the default, keeping the keyword version as a fallback, and adding a code check so "Strong fit" needs a specific shared trait.
3. **From the First Working Slice:** *"the readme should not tell the user how to download and run locally that is out of scope. We just want them to use the working up and running prototype that is linked in the browser."* Claude had written local setup steps into the README and rewrote it around the live link.

The prompts the product itself sends to the model are in `prototype/index.html` (`LIVE.profile` and `LIVE.rank`) and `src/lib/matching/llm.ts`.

## Where my judgment mattered

- **Rejected:** Claude's first README for the slice included full "run it locally" instructions. I cut them because graders should use the live link, not set up Node.
- **Rejected:** In an earlier AI-use log Claude drafted example prompts as if I'd sent them. I made it log only prompts that really happened, which is the rule I followed here too.
- **Deferred against a reviewer's suggestion:** I chose not to pull real local companies off the web (reviewer 1), because Loopedy only works if both brands opt in. See `docs/revision.md`.
- **Corrected:** Claude suggested matching real brand applications from a Loopedy waitlist as the next step. I pushed back, because the landing page isn't live and the class doesn't expect real customers or traction. I don't need a real waitlist to make the product better. I can grow the partner pool in other ways, like building more sample brands from publicly available information about real DTC brands, so the matching gets tested on a bigger and more realistic set.

## How I checked the work

- Ran the five evaluation cases plus two extras in both modes and compared them to the success criteria I set before testing. Results are in `docs/revision.md`.
- Ran the October version on the same inputs to make sure the before-and-after comparison is real, not remembered.
- Checked that the demo page and the Next.js code give the same simulated results on every case.
- Read every quote shown in the results against the brand descriptions, because the whole point of the evidence check is that quotes are real.
- **Still needs checking:** how stable the live model's ratings are across more than three runs, and whether my "specific vs general" split holds up on a bigger and more varied set of brands than my 16 samples.

## AI inside the product

| | |
| --- | --- |
| **Task** | Read a founder's application, decide whether Loopedy suits them, and rate every candidate partner for competition and customer overlap. |
| **Input** | The founder's category, size, customer description and preferred collab formats, plus the candidate brands left after the rules. |
| **Output** | A short brand profile (or follow-up questions, or an "out of scope" note), then for each candidate: competes or not, the most specific shared customer trait, a fit rating, quoted evidence and a suggested collab. |
| **Status** | Live in the demo for viewers signed in to claude.ai (Live AI mode). Simulated with keyword matching for everyone else and in the Simulated toggle. The rules, the quote check and the fit-label check are real code in both modes. |
