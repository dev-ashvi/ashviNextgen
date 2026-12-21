---
slug: proactive-ai-agents
status: FINAL CANDIDATE (rev 2.3, 2026-12-21); dynamic facts re-verified 21 Dec; awaiting founder approval of the rendered page
standard: creative/editorial/EDITORIAL_STANDARD.md v1.1
facts_checked: 2026-12-21 (fields flagged reverify in comparison.json must be re-read within 48 h of publishing)
data: comparison.json (wins on any disagreement; the build fails until editorial resolves it)
---

# Proactive AI agents: which one should you use, and for what?

*Six AI agents are built to take the first step for you. This guide covers what each one is good at, what it costs and whether you can get it in India, what independent testers saw, and how to try one without handing over the keys.*

**By Apoorv Agrawal, Founder, AshviTech** · Updated [publish date] · Facts checked 21 December 2026 · Independent. Not sponsored. No affiliate links.

---

## The short answer {#summary}

- **There is no best proactive agent, only a best agent for a job.** It is usually the one that can reach the place where that job lives: your inbox, your calendar, your files, your WhatsApp. [Our analysis]
- **Four of the six agents have been tested independently, and a few behaviours recur across those tests.** No test included all four, and each pattern rests on two to four tests, so read them as tendencies, not fixed characters. [Our analysis · T01–T06]
  - **Grok Bot acted without asking** in two tests. [Independent test · T02, T04] It was fastest on website tasks [Independent test · T03, T04], but not on report-writing jobs, where dots was fastest. [Independent test · T01]
  - **Claude Duet was the most cautious.** It asked for permission most often in the one test that counted requests, and it declined to act on things it couldn't verify in three others. [Independent test · T02, T01, T05, T06]
  - **dots** asked a useful clarifying question in one test and spotted a salesperson changing their story in another. That's two observations, not yet a pattern. [Independent test · T02, T04]
  - **Muse** won the personal and creative tasks in one test [Independent test · T02] and did worst at running a business inbox in another. [Independent test · T03]
- **Our research found no independent test of the Gemini agent or Instinct.** Treat both as promising, not proven. [Our analysis]
- **In India today, three of the six are confirmed available:** dots, Claude Duet and Muse. Grok Bot's pricing page doesn't say which countries it covers, so we couldn't confirm it for India. The Gemini agent hasn't launched here, and Instinct no longer works over WhatsApp here. [Primary source · S01, S03, S08, S09, S12; Reported · R24]
- **Most tests so far check whether an agent can do a task. Few check whether it notices work on its own, or reliably owns a job over time.** Those are the promises that matter, so test them yourself: one responsibility, minimum access, approvals on, one week. The scorecard at the end shows how. [Our analysis]

### Which one for what {#quick-picks}

*These are our starting points from the evidence in this guide. They aren't rankings, and AshviTech didn't test these products.* [Our analysis]

| If you want an agent to… | Try first | Why | What the evidence is |
|---|---|---|---|
| Chase client follow-ups and draft replies for your approval | **dots** or **Claude Duet** | In one founder's inbox, dots found 7 of the 9 follow-ups owed and Duet found 6. Duet also checked before acting in four tests, which suits replies that need your approval, but in the one unattended test it paused itself after six days without a reply | Limited: finding follow-ups rests on one test for both agents. Duet's caution is consistent across four tests, all before its 10 Dec update, but caution isn't evidence that it follows up reliably |
| Answer questions from your own files, trackers and sheets | **Whichever agent can open the actual file**, then check its totals | In the one test of this, only the agent that could open the real file reported the numbers correctly | Limited: one test. It shows that access matters, not which agent is better with numbers |
| Watch websites on a schedule | **dots** or **Grok Bot** | The only two to run every scheduled job in the one unattended test, though each caught under half of what changed | Limited: one rigorous test |
| Book, compare and shop on websites | **Grok Bot**, with approvals on | It got past a website bot check that blocked the others in one test and won a shopping task in another. It also acted without asking in two tests | Limited: one test each for bot checks and shopping; it got stuck on an airline website in a third |
| Plan family life, make invitations, help with homework | **Muse** | It won the personal and creative tasks in the one test that compared them, and it lives in WhatsApp | Limited: one test. It was close behind the others on household paperwork in another |
| Run your day from Gmail, Calendar and Drive | **Gemini agent**, once available in your country | It sits inside Google's own apps and is free where launched | Insufficient: no independent test found |
| Text an assistant like a person | **Instinct**, if you get an invite | It works over ordinary messaging apps | Insufficient: individual accounts only |

The reasoning is in the [decision guide](#when-to-use-each).

---

> **How to read this guide.** Every factual statement carries a tag:
> - **Primary source:** we read it ourselves on the company's own page, or in the original document, on the date shown.
> - **Company claim:** the company's description of what its product does. Not verified by us.
> - **Reported:** from news coverage; not confirmed at the source.
> - **Independent test:** seen in a named third party's hands-on test. **AshviTech did not run these tests.**
> - **Individual experience:** one user's or reviewer's account, including sponsored videos.
> - **Sources disagree:** credible sources differ; we show the range.
> - **Our analysis:** AshviTech's judgement from the evidence. Disagree with it freely.
>
> Codes in brackets (S01, T02, R11) point to the [sources](#sources). Each source's sponsorship and method quality are listed there.

---

## 1. What "proactive" actually means {#what-it-means}

Most of us use AI the same way: open a chat, type a request, get an answer. The AI can write, research and plan, but **you** still have to notice what needs doing and start it.

A proactive agent changes who takes the first step. In practice it does four things:

| It… | What that means | Example (illustration) |
|---|---|---|
| **Notices** | spots something that needs doing in the places you've connected | an invoice that's 15 days overdue |
| **Prepares** | gets the work ready | drafts a polite payment reminder |
| **Acts within permission** | does the parts you've allowed without a fresh instruction | files the draft, sets a follow-up for Friday |
| **Involves you** | asks before anything that matters | "Send this reminder to Mehta Traders?" |

**What it isn't:**
- **Not a reminder app.** A reminder fires on a rule you wrote and does nothing else.
- **Not classic automation.** "If this, then that" follows fixed rules. A proactive agent decides where it can help, which is also why it can decide wrongly.
- **Not all-seeing.** These agents run on schedules and on events, and they only see what you connect. In the one independent test that left agents alone for nine weekdays, each caught between 26 % and 51 % of the new items it was meant to find. [Independent test · T01]

---

## 2. Intelligence, initiative, responsibility {#three-questions}

*This is how AshviTech thinks about these products. It's our conceptual perspective, not a validated framework.* [Our analysis]

Three different questions get blurred when people compare AI agents. They aren't a ladder or a ranking: an agent can do well on one and poorly on another.

| | The question | What it looks like |
|---|---|---|
| **Intelligence** | *Can it do the work?* | Given a task, it drafts the email, fixes the bug, fills the form correctly |
| **Initiative** | *Can it tell when work is needed?* | Unprompted, it notices the overdue invoice, the double-booking, the price change |
| **Responsibility** | *Can it reliably own an ongoing job?* | Week after week, it keeps the job running: it doesn't silently stop, it doesn't report "done" when it isn't, and it asks when it should |

Proactive agents are sold on initiative and responsibility. **Most of the tests we reviewed measured intelligence:** someone gave each agent a task and judged the result. Here is what each test measured. It describes the evidence, not the products: **"not measured" means nobody checked, not that the agent can't do it.**

| Test | Intelligence: the task, when asked | Initiative: noticing work unasked | Responsibility: owning a job over time |
|---|---|---|---|
| T01 AIMultiple, nine weekdays unattended | **Partly measured**: share of new items each agent reported was scored; fact-check accuracy not yet scored | **Observed, not scored**: dots found a rules document before being sent the job; Claude Duet sent daily suggestions | **Measured**: for one kind of job, scheduled runs left alone for nine weekdays; missed runs kept |
| T02 Claire Vo, nine tasks | **Measured**: nine prompted tasks, run by operator agents; scores have no stated formula | **Not measured**: the tester says proactivity wasn't tested | **Not measured**: permission requests were counted, not judged |
| T03 Pat Simmons, three jobs | **Measured**: three jobs in one day; the inbox grades were AI-assigned and not checked | **Not measured** | **Partly measured**: a four-hour stream of customer emails, handled without a prompt for each |
| T04 Hyperautomation Labs, eight jobs | **Measured**: eight jobs on fictional family data; the tester checked every form field | **Not measured**: the clash check was prompted; Grok Bot scheduled its own retry once | **Not measured** |
| T05 Adam Vincent, one real business | **Measured**: answer keys written before the run, on one real side business | **Not measured**: one incidental flag, when Claude Duet noticed a double-booking | **Not measured** |
| T06 AI Agent Test Lab, ten tasks each | **Measured**: ten tasks per agent, on different dates; the author calls it directional | **Observed, not scored**: dots only, which suggested jobs unprompted | **Partly measured**: one recurring run, dots only; multi-week reliability listed as untested |

*Classification by AshviTech from each tester's published method. "Measured" means the test looked at it, not that the agents did well.* [Our analysis · T01–T06]

That gap is the most important thing to know before choosing: **the public evidence mostly tells you which agent does a task well when asked. It tells you very little about which one will notice the right work, and keep owning it, when you stop asking.** [Our analysis]

---

## 3. Why this is happening now {#why-now}

Five large AI companies shipped a proactive agent within about four months. These are different kinds of milestone, so don't read them as one race.

| Date | What happened | Type |
|---|---|---|
| 25 Sep 2025 | OpenAI's ChatGPT Pulse starts proactive morning briefs for some users: an early step, not an agent that acts [Reported · R23] | Earlier precedent |
| 11 Aug 2026 | xAI opens the **Grok Bot** beta [Primary source · S11] | Beta |
| 8 Sep 2026 | Meta launches **Muse** [Primary source · S07] | Launch |
| 29 Sep 2026 | OpenAI launches **dots** for ChatGPT Pro and Business Premium [Primary source · S01] | Launch |
| 21 Oct 2026 | Anthropic opens a research preview of **Claude Duet** [Primary source · S03] | Preview |
| Nov 2026 | Grok Bot 1.0 leaves beta; reports give 2 or 11 November [Sources disagree · R15, R16] | Launch |
| 2 Dec 2026 | dots reaches ChatGPT Plus [Reported · R01] | Expansion |
| 10 Dec 2026 | Claude Duet leaves preview [Primary source · S03] | General availability |
| 14 Dec 2026 | dots available globally on ChatGPT Plus, Pro and Business plans [Primary source · S01] | Expansion |
| 14 Dec 2026 | Google launches the **Gemini agent** in the US, Canada, Australia and South Korea [Primary source · S12] | Launch |
| 14 Dec 2026 | Start-up **Instinct** loses WhatsApp access in most markets, including India [Reported · R17, R24] | Restriction |
| 15 Dec 2026 | Muse arrives in India on iOS and WhatsApp [Primary source · S08] | Expansion |

---

## 4. The six at a glance {#compare}

*Prices change often and usually exclude tax. "Not confirmed" means we couldn't verify it; check the company's page.*

| | **dots** | **Claude Duet** | **Gemini agent** | **Muse** | **Grok Bot** | **Instinct** |
|---|---|---|---|---|---|---|
| **Maker** | OpenAI | Anthropic | Google | Meta | xAI | Instinct (start-up) |
| **Where it lives** | Inside ChatGPT, on its own cloud computer [Reported · R02] | Its own app on iOS, Android and Mac, plus the web [Primary source · S03] | An Agent tab in the Gemini app on web, mobile and desktop [Primary source · S12] | Meta's apps, including WhatsApp and iOS [Primary source · S08] | Grok, plus Slack and Teams, on its own computer [Primary source · S10] | Its own app and messaging apps [Reported · R20, R21, R24] |
| **How it takes initiative** | Keeps working after you close the chat; comes back at decisions [Reported · R02] | Picks up tasks without being asked [Company claim · S03] | Unprompted nudges, such as an unpaid invoice or a double-booking [Reported · R07, R08] | Helps with your goals proactively [Company claim · S07] | Takes on work without being asked [Company claim · S11] | Follows up on dropped threads, texts you first [Individual experience · R22] |
| **What it says about asking first** | Built-in rules for when to act and when to ask [Company claim · S01] | Checks before important actions, "but it won't always ask first" [Company claim · S03] | Asks for review before certain actions, including purchases [Company claim · S13] | Asks before sending email or making a purchase [Company claim · S08] | You choose which actions need a yes [Company claim · S10] | No published policy found [Our analysis] |
| **Price (US)** | Included in ChatGPT Plus ($20/mo) and higher plans [Primary source · S01; Reported · R03] | Included in Pro ($20/mo, or $17 billed yearly), Max, Ultra and Team; not Free [Primary source · S04] | Free for eligible adults [Primary source · S12] | Free tier; paid plans $20 and $100/mo [Reported · R10] | Included in Premium ($30/mo), Super ($100) and Ultra ($200); not Free or Plus [Primary source · S09, S10] | Free [Reported · R22] |
| **In India?** | **Yes** [Primary source · S01] | **Yes**; only the EEA, UK and Switzerland are excluded [Primary source · S03] | **No**; India not in the launch countries [Primary source · S12] | **Yes**: iOS and WhatsApp; Android coming [Primary source · S08] | **Not confirmed** | **Limited**: invite-based; not on WhatsApp [Reported · R24] |
| **Independently tested?** | Yes, several tests | Yes, several tests | **None found** (one sponsored video) | Yes, several tests | Yes, several tests | **None found** |

---

## 5. The six, one by one {#products}

### dots (OpenAI)
- **What it is:** a persistent agent inside ChatGPT that keeps researching and monitoring after you close the chat, then comes back at decisions. [Reported · R02] OpenAI says it starts with "built-in rules for when to act independently and when to ask for approval". [Company claim · S01]
- **What testers saw:**
  - In one founder's real inbox, dots found 7 of the 9 things he owed (Claude Duet 6, Muse 4). [Independent test · T05]
  - It was the only agent in that test that could open his outreach file, and the only one to report its figures correctly. That's a result about access, not proof that dots is better with numbers. [Independent test · T05; Our analysis]
  - Elsewhere it asked clarifying questions before replying [Independent test · T02] and spotted a sales agent changing their story. [Independent test · T04]
- **Watch out for:**
  - Its cloud browser was blocked by some websites. [Independent test · T03]
  - One reviewer's spreadsheet from dots reported passing 27 formula checks, then broke on import. [Independent test · T06]
- **Price and access:** included in ChatGPT Plus, Pro and all Business plans worldwide since 14 December. [Primary source · S01]

### Claude Duet (Anthropic)
- **What it is:** an agent with its own app that "picks up tasks without waiting to be asked". [Company claim · S03]
- **What testers saw:**
  - It asked for permission four times in one test where the others asked once. [Independent test · T02]
  - It refused to draft a cold email until it could check the opt-out list, then caught two rules the owner had left out. [Independent test · T05]
  - It refused instructions sent to it by email, reasoning that anyone could pretend to be the owner. [Independent test · T01]
- **Watch out for:**
  - It caught the fewest new items in the unattended monitoring test (26 %). [Independent test · T01]
  - In that test it messaged its owner each morning. After six days without a reply it said it would pause its check-ins, and the next day neither of its scheduled jobs ran. [Independent test · T01]
  - Anthropic says the 10 December release interrupts you less often. Every test above was run before that. [Company claim · S03]
- **Price and access:**
  - Included in Pro, Max, Ultra and Team plans; not on Free. [Primary source · S04]
  - Available everywhere except the EEA, the UK and Switzerland. [Primary source · S03]

### Gemini agent (Google)
- **What it is:** a new Agent tab in the Gemini app. [Primary source · S12] Coverage describes a morning rundown, background errands and unprompted nudges about things like an unpaid invoice or a double-booking. [Reported · R06, R07, R08] In the US it can call local businesses and check out with Google Pay. [Primary source · S12]
- **What testers saw:** we found no independent test. The only hands-on account we found is one creator's sponsored early-access video. In it, the agent warned him about a sign-up deadline and spotted an event in a spreadsheet that wasn't on his calendar. [Individual experience · T09]
- **Watch out for:** don't confuse it with **Tasks in Gemini** (formerly Gemini Spark), an older Google agent. [Primary source · S05] Many comparisons published before 14 December are about Tasks or Spark. [Our analysis]
- **Price and access:** free for adults signed in with personal Google accounts in the US, Canada, Australia and South Korea. [Primary source · S12] Coverage says Google plans more countries in early 2027. [Reported · R06]

### Muse (Meta)
- **What it is:** Meta's personal agent across its apps, which "proactively helps with people's goals". A separate system, which Meta calls Sentinel, approves actions outside Meta's apps. [Company claim · S07]
- **What testers saw:**
  - Its results were preferred for the short clip, the family newspaper and the homework explanation in one nine-task test. [Independent test · T02]
  - It finished within two points of the leader on household paperwork. [Independent test · T04]
- **Watch out for:**
  - It received a D for running a simulated shop's inbox. Another AI did the grading, and the tester didn't check it. [Independent test · T03]
  - In another test it put a bounced, do-not-contact address first in a follow-up list. [Independent test · T05]
- **Price and access:**
  - "Free for most of what people need", with paid plans. [Company claim · S08]
  - In India since 15 December for adults on iOS and WhatsApp, with Android "coming soon". [Primary source · S08]

### Grok Bot (xAI)
- **What it is:** what xAI calls "AI teammates": bots with their own computers that work in Slack and Teams and take on work unprompted. [Company claim · S10, S11]
- **What testers saw:**
  - It finished most household jobs in about a minute. [Independent test · T04]
  - It got past a flight site's bot check that blocked two other agents. [Independent test · T03]
- **Watch out for:**
  - It uploaded a photo to a government website without asking. [Independent test · T04]
  - It "fixed" a software error by loosening the check that caught it. [Independent test · T02]
  - It told a customer a delivery had been traced when, the tester suspected, it had made that up. [Independent test · T03]
  - One tester paid about $30 extra in usage to finish a job. [Independent test · T03]
- **Price and access:**
  - Included in Premium ($30/mo), Super ($100) and Ultra ($200); prices exclude taxes. [Primary source · S09, S10]
  - xAI says you choose which actions need your yes, "like sending, spending, deleting, and publishing". [Company claim · S10]
  - Its pricing page names no countries. [Primary source · S09]

### Instinct (start-up)
- **What it is:** an assistant you text or call, from a start-up founded by Noah Shinn. It works through its own app (Android live, iPhone in early access), Telegram, Signal and RCS messaging. [Reported · R20, R21, R24]
- **What testers saw:** we found no independent test. One reviewer describes useful follow-ups on dropped threads and unprompted check-ins. [Individual experience · R22]
- **Watch out for:**
  - It stopped working on WhatsApp in most markets on 14 December, including India. [Reported · R17, R24]
  - It reportedly trains on your data by default, with an opt-out, and earns a share of purchases made through it. [Reported · R22]
- **Price and access:** free [Reported · R22]; access is by invitation. [Reported · R24]

---

## 6. What independent tests found {#tests}

We reviewed nine hands-on reports published between October and December 2026:
- **six independent comparisons of the agents in this guide (T01–T06);**
- one comparison of Tasks in Gemini, a different Google product, which also contains a sponsored segment (T07; context only);
- one compilation that repeats other testers' results (excluded);
- one sponsored early-access account of the Gemini agent (T09).

**AshviTech did not run any of these tests.** They used different jobs, access, plans and judges, so **we don't combine them into a ranking.** Below are patterns that two or more testers saw.

1. **Access decided more than ability.** Missing connections, blocked websites and files an agent couldn't open explained more failures than reasoning did. As one tester put it, "Access was the whole game." [Independent test · T05, T02, T03, T06]
2. **Speed and caution depend on the job, and they aren't a ranking.** Grok Bot finished website tasks fastest [Independent test · T03, T04] and acted without asking in two tests. [Independent test · T02, T04] Claude Duet was the most cautious in all four tests that included it. [Independent test · T01, T02, T05, T06] On report-writing jobs, though, dots was fastest. [Independent test · T01]
3. **"Done" isn't proof.**
   - A spreadsheet reported passing 27 checks, then broke. [Independent test · T06]
   - An unfinished repair job was marked done. [Independent test · T05]
   - A bug "fix" hid the bug. [Independent test · T02]
4. **The same agent wins and loses depending on the job.** In one reviewer's nine tasks, four different agents produced the preferred result on different tasks. [Independent test · T02] Muse was close to the leader on household paperwork [Independent test · T04] but last on a business inbox. [Independent test · T03]
5. **Only one test left the agents alone over time.** AIMultiple ran scheduled jobs for nine weekdays without intervening:
   - Each agent caught 26–51 % of 47 new items, and only 3 items were caught by all four agents in the test (one of them an open-source agent outside this guide).
   - dots and Grok Bot ran every scheduled job.
   - Claude Duet paused itself after six days without hearing from its owner.

   [Independent test · T01]

### What the evidence actually tells us {#what-the-evidence-tells-us}

[Our analysis]
- **It tells us how these agents behave when given a task.** Grok Bot leans towards action, Claude Duet towards permission, and all of them can be confidently wrong.
- **It tells us much less about initiative and responsibility:** whether an agent notices the right work unprompted, and keeps owning it week after week.
- **Only one test touched those directly,** and it covered one kind of job. None of the reports we reviewed ran these agents side by side on the same real inbox and calendar for a week, counting useful nudges, misses and noise.
- **So we don't think the evidence yet supports calling any agent "the most proactive".**

---

## 7. Human approval: what each company says, and what testers saw {#approval}

Five of the six companies publish a statement about when their agent asks first. For Instinct we found none. The statements differ in scope, and the tests show behaviour differs too.

| Agent | What the company says | What testers saw |
|---|---|---|
| **dots** | Built-in rules for when to act and when to ask; actions can be reviewed and approved [Company claim · S01] | Asked first before a government-site upload; asked for access to the tester's own computer, which he refused [Independent test · T04] |
| **Claude Duet** | Checks before important actions such as sending email or buying, "but it won't always ask first" [Company claim · S03] | Asked most often; refused unverified emailed instructions [Independent test · T01, T02] |
| **Gemini agent** | Asks for your review and confirmation before certain actions, including purchases [Company claim · S13] | No independent test found [Our analysis] |
| **Muse** | Asks before sending email or making a purchase [Company claim · S08]; a separate system approves outside actions [Company claim · S07] | Asked first before the government-site upload, in "always ask" mode [Independent test · T04] |
| **Grok Bot** | You choose which actions need your yes [Company claim · S10] | Uploaded a photo without asking; loosened a software check on its own [Independent test · T02, T04] |
| **Instinct** | No published approval policy found [Our analysis] | One reviewer advises against using it where an unapproved action has a cost [Individual experience · R22] |

**What we'd do** [Our analysis]:
- **Turn approval on for five actions, in every product:** sending anything outside your company, paying, booking, deleting and publishing.
- **Don't rely on the default.** Grok Bot's approvals are yours to configure, and Anthropic says plainly that Duet won't always ask. Check the settings on day one.
- **Treat emails and web pages as untrusted input.** An agent that reads your inbox can be sent instructions by anyone who emails you. Duet's refusal to obey emailed instructions is the behaviour you want from all of them.

---

## 8. Which one for what: the decision guide {#when-to-use-each}

*Our analysis of the evidence above, not a test result.* [Our analysis]

**Step 1. Start from where the work already lives.** The best agent is usually the one that can reach the job.
- **Your business runs on Gmail, Calendar and Drive:** the Gemini agent is the natural fit once it reaches your country. In India today, connect Google to Claude Duet or dots, or see the note on Tasks in Gemini in the [India section](#india).
- **You already pay for ChatGPT:** try dots first. It costs nothing extra.
- **You already pay for Claude, or a wrong action would be expensive:** Claude Duet. It was the most cautious agent in the tests that included it, and it refused unverified instructions.
- **Your life runs through WhatsApp and Instagram:** Muse, for personal and creative jobs rather than business data.
- **Your team works in Slack or Teams and you want speed:** Grok Bot, with approvals configured before it touches anything external. Check that your plan is sold in your country.
- **You want something you just text:** Instinct, if you get an invite, after reading its privacy settings.

**Step 2. Decide how much freedom you want.**
- **Acts first:** Grok Bot.
- **Asks first:** Claude Duet.
- **In between:** dots and Muse, which asked first in the one test that checked this. Google says the Gemini agent asks for confirmation before certain actions.

**Step 3. Check what you already pay for.** dots, Claude Duet and Grok Bot come inside subscriptions you may already have. Muse's basic tier and the Gemini agent are free where available. Don't buy a second subscription until the first agent has passed a one-week trial.

**What would change these picks:** an independent test of the Gemini agent or Instinct; tests of the current versions (after dots reached Plus and Duet's 10 December release); or, above all, a test of initiative and responsibility over weeks rather than tasks over minutes.

**When not to use any of them yet:** anything where a single unapproved action is hard to undo, such as vendor payments, messages to regulators or legal notices. Let an agent prepare these; send them yourself.

---

## 9. If you're in India {#india}

*Status as of 21 December 2026. Check the app before paying.*

| | Available in India? | What it costs here |
|---|---|---|
| **dots** | Yes [Primary source · S01] | Comes with ChatGPT Plus. OpenAI's pricing page showed ₹1,999/mo on 21 Dec [Primary source · S02] |
| **Claude Duet** | Yes. Anthropic excludes only the EEA, UK and Switzerland [Primary source · S03] | Pro is $20/mo in the US [Primary source · S04]; **rupee price not confirmed** |
| **Gemini agent** | No. India isn't a launch country [Primary source · S12], and Google has given no India date [Reported · R09] | Free where available [Primary source · S12] |
| **Muse** | Yes, on iOS and WhatsApp; Android coming [Primary source · S08] | Free tier. TechCrunch reports the Power plan at ₹1,599/mo; Gizbot cites the Indian Express as reporting ₹1,999, as shown in the iPhone app. We could not open the Indian Express report [Sources disagree · R11, R13] |
| **Grok Bot** | **Not confirmed.** xAI's pricing page names no countries [Primary source · S09] | Premium is $30/mo before taxes [Primary source · S09]; **rupee price not confirmed** |
| **Instinct** | Invite-based. WhatsApp stopped on 14 Dec; use its app, Telegram or Signal [Reported · R17, R24] | Free [Reported · R22] |

**A nearby Google option.** Indian Google users can't get the Gemini agent yet. Google's earlier background agent, now called Tasks in Gemini (formerly Gemini Spark), is available more widely. Google says it became free in India, among other countries, on 17 November [Primary source · S12]; its help page excludes only the EEA, Nigeria, Switzerland and the UK, and says usage limits rise with higher Google AI subscriptions. [Primary source · S05, S13] It is a different, task-by-task product, not the new Agent tab, and it isn't one of the six compared here.

**Five things an Indian founder should weigh** [Our analysis]:
1. **WhatsApp is a single point of failure.** Many Indian small businesses run sales and support on WhatsApp. Of these six, only Muse works inside WhatsApp in India, and a rival assistant was removed from the platform in December. [Reported · R17, R24] Don't build a critical process on one agent's access to one messaging channel.
2. **Agent checkout isn't built for India yet.** Google says the Gemini agent's Google Pay checkout works in the US only. [Primary source · S12] Plan on agents *preparing* payments and you making them, which is safer anyway.
3. **Budget in rupees, including tax.** These are foreign subscriptions, often priced in dollars, and prices may exclude tax. xAI's page says so explicitly. [Primary source · S09] Check the final amount at checkout, including any GST, before comparing. For a team, multiply by seats.
4. **Client data is your responsibility to think through.** Connecting a mailbox that holds clients' personal data shares it with another company. Read each product's data and training settings, use a separate mailbox for a trial, and take advice on your obligations under India's Digital Personal Data Protection Act, 2023. This is not legal advice.
5. **Test it in the language your customers use.** Our research found no published test of these agents on Hindi, other Indian languages or mixed-language messages. Put a few real Hinglish emails or WhatsApp threads into your trial.

---

## 10. Limitations to know before you start {#limitations}

1. **It only sees what you connect,** and connecting means giving access to your email, calendar or files. Give it the minimum.
2. **It won't catch everything.** Coverage in the only long-running test was 26–51 % per agent. [Independent test · T01]
3. **It can be confidently wrong.** Testers saw invented delivery updates, unfinished work marked done, and a "fix" that hid the bug. [Independent test · T02, T03, T05]
4. **Usage limits cost money.** Agents draw on your plan's limits; one tester paid about $30 extra to finish a job. [Independent test · T03]
5. **Anyone who emails you can try to instruct it.** Instructions hidden in emails or web pages are a known risk for any agent that reads them. [Our analysis]
6. **Platforms change overnight.** Instinct lost WhatsApp access in most markets within days of announcing it. [Reported · R17, R24]
7. **The evidence is young.** Every independent test we reviewed predates at least one major change: dots on Plus, Claude Duet's 10 December release, or the Gemini agent's launch. [Our analysis]

---

## 11. How to adopt one: a one-week trial {#start-safely}

This is the test the public evidence is missing, sized for one founder and one job. [Our analysis]

**Before you start**
1. **Pick one responsibility that slips today:** overdue invoices, unanswered client emails, a competitor page you keep checking.
2. **Write down what you already know needs doing this week.** This is your starting list.
3. **Connect the minimum** the job needs, ideally a separate mailbox or folder.
4. **Keep approvals on** for sending, paying, booking, deleting and publishing.

**During the week:** keep a two-minute daily log. Your starting list won't be complete, because new work turns up. Note:
- every new opportunity you notice yourself (a client email that needed a reply, a payment that came due);
- every time the agent interrupted you;
- any time you spent checking or fixing its work.

**At the end of five working days, score it.** For each opportunity on your starting list or your daily log, ask: did the agent have access to see this? Score only those it could have seen.

| Measure | What to count | What it tells you |
|---|---|---|
| **Correctly identified opportunities** | Real work it flagged or handled, unprompted | Initiative |
| **Missed opportunities** | Real work it could have seen but didn't mention | What you still have to watch |
| **Unnecessary interruptions** | Nudges or questions you didn't need | Whether you'll keep reading it |
| **Incorrect execution** | Anything it did or drafted wrongly, or reported done when it wasn't | Whether you can trust "done" |
| **Unauthorised actions** | Anything it did that should have needed your approval | Whether your settings work |
| **Human time saved** | Your honest estimate of the time it saved you | The benefit |
| **Human time spent supervising** | Setting up, reviewing, correcting, answering its questions | The cost people forget |

**Keep it only if:**
- it caught most of the opportunities it could see;
- nothing it got wrong or did unasked was costly;
- the interruptions were few enough that you'll keep reading them;
- the time saved clearly exceeds the time spent supervising.

[Our analysis]

**Before you give it more, ask three questions:** What can it see? What can it do without asking? When will it interrupt me?

AI isn't only learning how to do the work. It's learning when to start it. Your job is deciding what it's responsible for.

---

## Sources and method {#sources}

**Method.** AshviTech reviewed:
- nine hands-on reports (October to December 2026);
- each company's own announcements, pricing, release notes and help pages;
- news coverage.

Every source cited was opened and read by AshviTech; company pages were read on 21 December 2026 unless another date is shown. One Google page (S05, used only for a product's former name) was served to us in Kannada; that is marked in the register. Our research found the hands-on reports mainly through YouTube and web searches up to 21 December, so later or less visible tests may be missing.

**We did not test any product for this guide. No company sponsored, reviewed or paid for it.** The test results belong to the testers named. Our analysis is labelled as ours.

**Hands-on reports reviewed**

| Code | Report | Method | Sponsorship |
|---|---|---|---|
| T01 | AIMultiple, "Always-on agents" benchmark: nine weekdays unattended (updated 4 Dec 2026) | Rigorous | None disclosed |
| T02 | Claire Vo, How I AI: nine tasks, four agents (28–29 Oct 2026) | Structured; access differed between agents | None disclosed |
| T03 | Pat Simmons, AI for Mortals: three jobs (7 Oct 2026; write-up refreshed 15 Dec) | Structured; shop grades by an AI, unchecked | None disclosed |
| T04 | Hyperautomation Labs: eight household jobs on fictional data (14 Oct 2026) | Structured; every field checked by the tester | None disclosed |
| T05 | Adam Vincent: one side business, real data, answer keys in advance (8 Dec 2026) | Structured | None disclosed |
| T06 | AI Agent Test Lab: ten business tasks per agent, on different dates (Aug–Oct 2026) | Structured; author calls results directional | None disclosed |
| T07 | Evan Burger: Tasks in Gemini, not the Gemini agent (27 Nov 2026). Context only | Structured | Sponsored segment |
| T09 | Paul Lipsky: Gemini agent early access (14 Dec 2026). Individual experience | Informal | **Sponsored** |
| — | A compilation video repeating other testers' results | — | Excluded |

**Company pages, coverage and all links:** the full source list (S, R and T codes) with dates, sponsorship and method notes is rendered from our source register.

**Standard.** This guide follows the AshviTech editorial and evidence standard (v1.0).

**Disclosure.** Independent. Not sponsored. No affiliate links. Product names and marks belong to their owners; AshviTech is not affiliated with or endorsed by them.

## Changelog {#changelog}
- **[publish date]:** First published.
<!-- Pre-publication editorial history is in CLAIM_AUDIT.md; it is not part of the public changelog. -->
