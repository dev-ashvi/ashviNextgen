# Who Controls Intelligence?

*In four days, two companies showed how access to advanced AI is now decided. In June, a government had already shown how it can be switched off. India should plan for all three.*

---

On 18 December, Anthropic said its next Opus model would stop helping people research how large language models are built from scratch. Three days later the model arrived with that limit in place. The same day, OpenAI announced GPT-Ada, a powerful model for science and engineering that only selected partners can use.

**One company limited what everyone may do. The other limited who gets in.**

We do not oppose safety limits simply because they limit us. Some capabilities probably should be restricted. What concerns us is a future in which access to intelligence follows rules that the people affected cannot examine, challenge or influence.

## 1. Two companies, two gates {#two-gates}

Think of advanced AI as a building.

Anthropic lowered the ceiling. Everyone can still enter, but nobody outside the company can reach one shelf: its newest models' best help with building new language models. OpenAI built a door. Behind it is a stronger set of tools, and OpenAI decides who walks through.

There is also a third control, easy to forget until it is used: the switch. In June, a US government order led to two Claude models going dark for everyone, everywhere.

![Three line drawings. The ceiling: every dot stops at the same height. The door: one dot passes through a gap in a wall. The switch: a connection is open, and the dot beyond it is empty.](/insights/who-controls-intelligence/mechanisms.webp "Three ways access to AI is controlled. Concept and drawing: AshviTech.")

- **The ceiling is capability control.** You have the model, but not everything it could do.
- **The door is access control.** The model exists, but only some people may use it.
- **The switch is continuity control.** You have the model today, and someone else can end that.

These are different powers, often held by different people. A fair rule for the door does nothing about the switch.

None of this is unusual for a private business. But companies, universities and governments are starting to build on this intelligence. Once that happens, "it is their product" stops being a complete answer.

## 2. Anthropic lowered the ceiling {#anthropic}

The new limit covers *pretraining*, the first stage of building a language model. [Anthropic's list](https://www.anthropic.com/news/expanding-safeguards-ai-research) is data, tokenizers, model architectures, optimizers and scaling, "at all model sizes".

Ask Claude Opus 5.6 for help with these, and a filter is meant to pass your request to the older Opus 5.5 [and tell you so](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6). Developers using the API have to turn that handover on. Sonnet 5.6, a less capable model released the same day, does not have this request filter, but its training is limited too.

This is not a ban on AI research. Here is roughly where the line falls:

- **Not targeted:** everyday coding, traditional machine learning such as fraud detection, and fine-tuning an existing model.
- **Mostly not blocked today:** reinforcement learning. Anthropic says more blocks may come.
- **Partly limited:** low-level code for AI chips. It is blocked only for [certain nonstandard chips](https://www.anthropic.com/document/claude-opus-5-6-sonnet-5-6-system-card), but training also limits what the model knows.
- **Sent to Opus 5.5:** designing a tokenizer, architecture or optimizer for a language model, or studying how such models scale, even small ones.

Anthropic estimates that fewer than 0.1% of sessions are affected. It has not published how it worked that out.

A second change is harder to see. Since Fable 5.2 in November, Anthropic has also [taken steps during training](https://www.anthropic.com/claude-fable-5-2-mythos-5-2-system-card) to limit how good its public models become at this work. [Both Opus 5.6 and Sonnet 5.6](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) were trained this way. You can see a filter working. You cannot see a skill that was held back.

Then comes the sentence that caused much of the anger: "Our internal research models [do not have these limits](https://www.anthropic.com/news/expanding-safeguards-ai-research)."

Anthropic said this openly, and it deserves credit for that. It also admitted that some legitimate research will be blocked.

One gap stands out. For biology and cybersecurity, Anthropic has [verification programmes](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) that qualified professionals can apply to. We found no published equivalent for pretraining. As far as we can tell, a university lab or a small company has nowhere to apply.

## 3. OpenAI built a door {#openai}

GPT-Ada is mainly available through a programme called Voyager, to a ["small group"](https://openai.com/index/voyager/) of companies and research organisations. Its [system card](https://deploymentsafety.openai.com/gpt-ada), OpenAI's own safety document, calls this a "limited, invitation-only preview". GitHub is also offering it to a [limited group](https://github.blog/changelog/2026-12-21-gpt-ada-is-now-in-private-preview-for-github-copilot/) of its business customers.

There is a safety reason for the door. OpenAI measures dangerous capabilities in three areas and rates Ada like this:

- **Cybersecurity: Critical,** the top level. The concern is a model that can find and use serious unknown flaws in well-protected systems, or run a whole attack from a simple goal.
- **Biology and chemistry: High.** The concern is helping someone with little expertise work with a known danger.
- **AI self-improvement: High,** below Critical. The concern is AI research moving faster than people can check it.

These are [OpenAI's own ratings](https://deploymentsafety.openai.com/gpt-ada), made with outside testing as extra context. OpenAI says it has applied its strongest safeguards yet. For cybersecurity and AI self-improvement, it says they cover both internal and external use. It also expects vetted partners to carry less risk of misuse than a wide release would. That is a serious argument. A model rated Critical for cyberattacks should not simply be handed to everyone.

The weakness is how little outsiders can see of the door. Organisations can [register interest](https://openai.com/form/voyager/), though OpenAI says this does not guarantee access. Partners must pass eligibility checks and meet geographic requirements. We could not find those requirements published, or a list of eligible countries. An Indian company can fill in the form. It cannot find out in advance whether it stands a chance.

What is behind the door could be valuable. OpenAI says some capabilities "may be [unique to each partnership](https://openai.com/index/voyager/)". It claims that software written by Ada could cut a $100 million hardware bill to as little as $28 million. That is a best case from its own modelling, but even a fraction of it would matter to a competitor working without it.

Three more facts count on OpenAI's side:

- **It says it will share.** It plans to bring "many of these capabilities" to its widely available models, with no date.
- **Being invited is not always being ahead.** On [one public leaderboard](https://traictory.com/news/2026-12-22-openai-voyager-gpt-ada), Ada and the publicly available Opus 5.6 are almost level.
- **It gives access away elsewhere.** A separate programme aims to offer [100,000 academics](https://openai.com/index/chatgpt-for-academic-researchers/) free use of its frontier models.

So does Voyager widen access or create a new hierarchy? Both. Capabilities that once stayed inside OpenAI now reach some outsiders. They reach them first, on terms the rest of us cannot read.

## 4. The danger is real, and unproven in its strongest form {#evidence}

Anthropic's case rests on the *compute multiplier*: a discovery that lets you build an equally capable model with fewer chips.

Governments can count and control chips. They cannot recall an idea. Anthropic's worry is that AI is getting better at finding these ideas, and that each one makes powerful AI cheaper for everyone, including people who would skip the safety work.

**What the evidence shows.** AI is probably speeding up AI research. METR, an independent evaluator, estimated in November that Anthropic's progress was running at [about twice its earlier rate](https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/), probably mostly because of AI. It added that a true figure of 1.3 or 3 times would not surprise it.

**What it does not show.** We found no public demonstration of an AI developing its own successor without people. Both companies say they have not reached that point. Anthropic writes that ["we are not there yet"](https://www.anthropic.com/institute/recursive-self-improvement), and that it is not inevitable. OpenAI judged that Ada could not pretrain a frontier model [on its own](https://deploymentsafety.openai.com/gpt-ada). That could change.

**Can limits like these work?** Probably not for ever. Blocked users can turn to a rival, to an open model or to Opus 5.5. Epoch AI found that this year the best open models trailed closed ones by [about four months on average](https://epoch.ai/data-insights/open-closed-eci-gap).

But a safeguard does not have to be permanent to be useful. A few months can be enough to improve security, test a system or agree on a rule. Buying time is a legitimate aim. It also raises a fair question: time for whom, and to do what?

## 5. What the critics get right, and what they miss {#reactions}

The reaction was loud, and mostly negative. Hugging Face's chief executive, Clément Delangue, said the decision speeds up the concentration of ["extreme power"](https://www.cnbc.com/2026/12/20/anthropic-ai-claude.html) in fewer hands. NVIDIA and the head of Mistral criticised it too. A cancellation campaign called DeClaude appeared within days. Its numbers are [self-reported](https://dumpclaude.com/live), so nobody knows its true size.

Many of these critics have interests of their own. NVIDIA sells chips, Mistral competes with Anthropic and Hugging Face benefits from open models. That does not make them wrong, but it should make us careful.

Some outsiders support the block. Gavin Weinberg of EncodeAI called it ["the right call"](https://manyfutures.substack.com/p/weekly-notes-on-ai-policy-and-safety-d63), while worrying that Anthropic cannot be trusted with the technology either.

That worry is where critics and supporters meet. The real problem is not that a company drew a line. It is how little the rest of us can see, check or enforce.

**The rule binds others more tightly than its author.** Anthropic has delayed its next major training run by at least six weeks, and that is a real cost. But in its own words, it has ["not paused smaller-scale R&D"](https://www.anthropic.com/news/risk-report-updates), including experimental pretraining. A student's small experiment is redirected. The company's small experiments continue, with better tools.

Anthropic's answer is that it can guard what it finds, test it and slow down if needed, and that it cannot do so for discoveries made elsewhere. That is a fair distinction. It has also said it is ["sympathetic"](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) to the criticism that its own research should have limits. But the argument depends on how well it guards its discoveries, and the company says that no frontier developer's security is [strong enough](https://www.anthropic.com/news/risk-report-updates) against the most capable attackers.

**Outside checking exists, but it is hard to enforce.** Anthropic has begun giving a METR team [employee-like access](https://www.anthropic.com/news/an-update-on-independent-evaluators). It has called for independent evaluators to be [required by law](https://www.anthropic.com/news/policy-principles-embedded-evaluators), with public reports and governments able to act on them. Those are serious proposals. Today, though, Anthropic itself says these steps [are voluntary](https://www.anthropic.com/news/expanding-safeguards-ai-research). And so much was removed from METR's published assessment that, METR says, the public has to rely on its judgment ["much more than would be ideal"](https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/).

**OpenAI's open question is different.** We found no similar public block on pretraining work. OpenAI says Ada's gains in chip design and low-level software "could [significantly accelerate](https://openai.com/index/voyager/)" future AI systems, and it is offering them to partners it selects. Outsiders should be able to follow how it weighs that speed against its own High rating for AI self-improvement.

Two leading labs faced related risks in the same week and chose different controls. That does not prove either one wrong. Both choices may be reasonable. But when careful people reach different answers to a question this large, the reasoning should be open to more people than the ones who sell the product.

### Is it anti-competitive?

The unequal effect is documented. The intent is not, and we will not claim it.

An antitrust economist, Cristina Caffarra, called Anthropic's policy ["plainly outrageous"](https://thenextweb.com/news/anthropic-claude-research-block-antitrust-caffarra-lecun). That is one expert's opinion. We found no regulator or court that has ruled against either company over these decisions, and one economics paper describes ["fierce competition"](https://www.nber.org/papers/w33139) among the leading players.

Nor do we know how many legitimate researchers are affected. We found no published number.

## 6. The Intelligence Access Divide {#access-divide}

For years, the question about AI access was simple: can you use it or not? This year showed that the question is too small. We propose a wider one.

**The Intelligence Access Divide is the gap between those who can depend on advanced AI and those who can use it only while someone else allows it.**

This is AshviTech's proposed way of thinking, not an established academic classification, and we have not tested it as a measure. Researchers have mapped nearby ground: one paper studies [unequal access to AI agents](https://arxiv.org/abs/2510.16853), and another an ["intelligence gap"](https://aisel.aisnet.org/amcis2025/sigadit/sigadit/9) between people. Our focus is narrower: what happens when somebody else holds the controls.

It has five dimensions. The ceiling, the door and the switch each act on one. The last two decide how much those controls can hurt you.

| Dimension | The question | The control | What 2026 showed |
|---|---|---|---|
| **Availability** | Can you get it at all? | The door | GPT-Ada: only if you are selected |
| **Capability** | What will it do for you? | The ceiling | Opus 5.6: you have the model, but not its help with pretraining |
| **Continuity** | Can it be taken away or changed? | The switch | June: two models disappeared overnight |
| **Control** | Can you run and govern it yourself? | Who holds the building | Open-weight models can run on machines you choose, if you can afford and manage them |
| **Development** | Can you improve it, not only use it? | Who can build another | The newest public Claude models are deliberately held back here |

The dimensions do not move together, and that is why they are useful. A Voyager partner may have some of the strongest capability available and little control over it. A small company running an open model may be months behind on capability and well ahead on continuity.

**Continuity** can fail even when a supplier means well. In its own tests, Anthropic found that Opus 5.6 wrote chip code that ran [about 15% slower](https://www.anthropic.com/document/claude-opus-5-6-sonnet-5-6-system-card) when certain wording was added to a request. It says this was not intended, that its training limits are a less likely cause, and that it has not fully established the reason. If a maker can be surprised by its own model, customers need their own tests.

**Development** can compound. Better AI helps you do better research, which helps you build better AI. If the best tools keep reaching the same few organisations first, a gap of months could keep renewing itself. We have not seen proof that this is happening. We think the conditions for it are in place.

## 7. This is not only an American argument {#international}

**China** is both a reason for the policy and a sign of its limits. Anthropic names China catching up as one of three main risks, and says US labs are rarely more than [six to 12 months](https://www.anthropic.com/news/expanding-safeguards-ai-research) ahead. Open models from China are also part of what a blocked developer can turn to. We found no public response from the main Chinese labs. One Chinese industry commentator called the decision "hobbling [technological development](https://www.scmp.com/tech/big-tech/article/3378882/anthropics-claude-research-ban-goes-against-spirit-science-chinese-expert)".

**Europe** is working as a bloc. The European Commission is preparing a [blueprint](https://digital-strategy.ec.europa.eu/en/library/eu-action-plan-cybersecurity-and-artificial-intelligence) for secure access to advanced AI, for now only in cybersecurity.

**Japan** offers a third idea. During June's disruption, Sakana AI released a system that [coordinates](https://csdronline.com/blind-spot/eighteen-days-of-dark-the-fable-5-embargo-and-indias-ai-hedge/) other companies' models instead of trying to beat them.

Compete, act together or stay flexible. India will need some of all three.

## 8. India's wake-up call {#india-wake-up}

For India, the most important date is not 18 December. It is 12 June.

That day, the US government applied export controls to Anthropic's two newest models, Fable 5 and Mythos 5, and barred foreign nationals from using them. Anthropic could not [verify nationality](https://www.anthropic.com/news/redeploying-fable-5) in real time, so it switched both models off for everyone. Older Claude models kept working.

![A timeline of June 2026 with a gap in the middle. 12 June: both models go off. 26 June: some US organisations are approved for Mythos 5. 1 July: Fable 5 returns worldwide.](/insights/who-controls-intelligence/eighteen-days.webp "The controls lasted 18 days, from 12 to 30 June 2026. Source: Anthropic, 30 June 2026. Drawing: AshviTech.")

This was not Anthropic's choice, and it [said it disagreed](https://www.anthropic.com/news/fable-mythos-access). That is exactly why it matters. An Indian company could have had a good contract, a good relationship and a supplier on its side, and still have lost access overnight. When access began to return, a set of US organisations was approved first. As policy adviser Prasanto Roy put it, there is ["no such thing"](https://techcrunch.com/2026/06/13/as-anthropic-suspends-access-to-new-models-india-debates-its-ai-future/) as a geopolitically neutral foreign model.

Later in June, the US reportedly assured India that trusted partners would not be cut off abruptly. A senior Indian official [declined to fully endorse it](https://theprint.in/india/governance/india-hedges-against-us-curbs-on-frontier-ai-parses-washingtons-access-assurance-carefully/2974519/), noting that it applied only once access had been given, and pointed to open-source and Indian models as a fallback. A diplomatic assurance is useful. It is not a guarantee of uninterrupted access.

### What December could mean for India

Indian experts are concerned, and careful. [Moneycontrol](https://www.moneycontrol.com/artificial-intelligence/anthropic-s-ai-research-curbs-could-pose-fresh-challenges-for-india-s-ai-startups-article-14109259.html) spoke to several of them:

- **Krishna Pillutla** of IIT Madras said AI tools can make pretraining more efficient, which helps teams with little money and few chips. The new limits could affect that.
- **Neil Shah** of Counterpoint Research called them "private algorithmic export controls", but expects little immediate effect on companies that build applications.
- **Sasank Chilamkurthy**, who runs the AI infrastructure company JOHNAIC, said the decision strengthens the case for sovereign AI.

These are warnings about what could happen, not reports of damage. We found no Indian team saying publicly that the block has hurt its work.

### The part India has to fix itself

India has made real progress. The government says nine start-ups have released [15 Indian models](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2353332&lang=1&reg=3) on its AIKosh platform. It reports about 111 million GPU hours allocated to 237 users, although [an earlier official figure](https://www.tribuneindia.com/news/business/govt-identifies-20-indigenous-ai-foundation-model-proposals-under-indiaai-mission-parliament/) was far lower and we could not reconcile the two.

Releasing a model is not the same as having it used. Analytics India Magazine reviewed the year and judged that one Indian model maker, Sarvam, had reached [real scale](https://analyticsindiamag.com/ai-features/indian-llms-2026-scorecard-what-shipped-and-what-stalled). That is one publication's view, but it names three problems worth taking seriously:

1. **Research.** It looked for published papers and found few.
2. **Serving.** Public money helped train models. It did not pay to run them for millions of people.
3. **Distribution.** Indian companies can already reach GPT, Claude and Gemini through the cloud they use. A local model needs a reason to be chosen.

Lifting every foreign restriction would help some researchers. It would not, on its own, solve these three.

So we reject two easy answers. "India must build its own frontier model" is a slogan until someone explains who will use it, who will pay to run it and who will improve it next year. "Just build apps on whatever is available" failed its test in June.

**Intelligence independence does not mean copying every frontier model at home. It means having the research, infrastructure, skills and alternatives to keep going when someone else's decision changes.**

## 9. The Switch-Off Test {#switch-off-test}

What would happen if the AI you depend on stopped, or changed, tomorrow? Take the system that would hurt most to lose, and answer six questions.

| Question | You are ready if | Warning sign | First step |
|---|---|---|---|
| **1. Deployment:** where can it run? | It can run on machines you, or a provider you choose, control | It runs in only one company's cloud | List every place a model is called |
| **2. Continuity:** who can stop it, and what happens then? | You know who can cut access, and your key service keeps working | "It has never gone down" is the plan | Write down what fails in the first hour |
| **3. Change:** would you notice if it got worse? | You run your own tests after each model update | You learn about changes from customers | Save 50 real tasks with good answers |
| **4. Portability:** can you take your work with you? | Your data, prompts and tests are stored separately from any one model | Your logic lives inside one vendor's tools | Move prompts and tests into your own files |
| **5. Substitution:** have you tried a replacement? | You have run real work on a second model and know what gets worse | A backup is named in a document, never tested | Run those 50 tasks on one open model |
| **6. Expertise:** can your people improve it? | Someone on your team can evaluate and adapt a model | Only the vendor can explain a failure | Give one person the time and the job |

**How to read your answers.** We do not give a score, because the questions are not equal. If 2 and 5 are weak, fix them first: you have no working fallback. If 3 is weak, you may already have a problem you cannot see. If only 6 is weak, you can probably survive a shutdown, but you will keep depending on others for progress.

Not every system needs to pass. A tool that drafts social posts can fail safely. One that supports a hospital, a bank or a public service should not.

**What about open models?** If you hold a copy of a model and run it on machines you control, its maker cannot switch that copy off remotely. That is a real advantage on question 2, and it has limits. You need the hardware and the skills. A rented server can still be withdrawn. The licence sets terms, security fixes become your job, and future versions may never come. An Indian-made model that depends on one supplier could fail several of these questions too. **Where a model was born matters less than who holds the switch.**

## 10. Where AshviTech stands {#our-position}

**Limits on powerful AI can be legitimate. The more they shape what everyone else can do, the more open, independent and enforceable the oversight behind them should be.** Some of that oversight exists, and both companies publish detailed safety documents. It is not yet enough for decisions of this size.

### For AI companies

If you limit a capability for safety, five things would make that limit easier to trust:

- **A published rule:** what is limited, why, and what evidence would change it.
- **A route for legitimate researchers,** with public criteria and a deadline for answers. Anthropic already does something like this for biology and cybersecurity.
- **An appeal** to someone outside the product team.
- **A review date,** so the limit must be justified again.
- **The same scrutiny at home,** with independent evaluators who check internal use and publish what they find.

If you choose partners instead, publish who can apply, from which countries, how you decide and when the wider public can expect access.

### For governments

Anthropic supports laws that would bind [every frontier developer](https://www.anthropic.com/news/expanding-safeguards-ai-research), including itself. OpenAI says progress past certain thresholds should require [proof of safeguards](https://openai.com/index/people-must-remain-in-control-of-the-future/). Take both at their word, and write rules that neither company controls.

### Open research, and the rare exception {#open-and-sensitive}

We want India to fund open research on making AI more efficient. We also accept that a few discoveries should be reviewed before they are published. Those two views can look like a contradiction, because a compute multiplier *is* efficiency research.

The difference is what a result could do, not what its topic is or who found it.

- **Open by default.** Running existing models more cheaply. Adapting them to Indian languages. Better data, better tests, and repeating published work. Most research belongs here, and publishing it is how a country learns.
- **Reviewed first, in rare cases.** A new method that sharply cuts the computing needed to train the most powerful models, with evidence that it still works as models grow. Or a result that clearly adds to a dangerous ability, such as a cyberattack.

The review should be short, independent and biased towards publication, with a deadline and written reasons. It should never be a permission slip for ordinary research.

This line will not always be clean. An idea found in a cheap experiment can matter for the largest models, and that is Anthropic's strongest point. We do not know where the threshold should sit. It should be set in public, with researchers, and not by any one company.

### For India

- **Require a tested fallback** for critical public services that use AI, and practise switching to it.
- **Pay for use, not only for training.** Support the cost of running models that people choose, and stop funding those they do not.
- **Reserve public computing for open efficiency research,** published by default, with the narrow exception above.
- **Negotiate as a major customer.** India is second only to the [United States](https://www.anthropic.com/research/india-brief-economic-index) in total Claude.ai use. Ask for notice periods, continuity terms and clear eligibility rules.
- **Build the ability to test models.** A country that cannot evaluate AI must take someone else's word for both its power and its danger.
- **Work with others.** Many countries share India's position, and they will get better terms together.

### For founders

Run the [Switch-Off Test](#switch-off-test) on your most important system this week. Use the best models in the world where they help you. Just do not let one of them become the wall that holds up the house.

> India should be capable of using the best intelligence in the world, and capable of continuing without it.

## Founder's note {#founder-note}

> [!INSIGHT] A personal perspective from Apoorv Agrawal
> As an independent technology founder building AI-native products in India, I work with intelligence from multiple providers. I experiment with frontier models, open-weight models and locally operated intelligence systems.
>
> The more I build, the more I realise that access to intelligence and control over intelligence are fundamentally different things.
>
> That is precisely why these recent developments concern me.
>
> I have immense respect for what Anthropic and OpenAI have achieved. But respecting their work does not mean agreeing with every decision they make.
>
> Modern artificial intelligence is the result of decades of collective scientific progress. I believe the opportunity to contribute to its future should not become a privilege reserved for a select group of organisations.
>
> As an Indian founder, I do not want us to remain merely consumers of intelligence developed elsewhere. I want us to actively participate in understanding it, developing it and building new possibilities with it.
>
> That does not mean rejecting foreign technology or attempting to replicate everything independently. It means developing the capabilities necessary to make our own choices.
>
> This is also part of the larger vision behind AshviTech: intelligence as a capability that empowers individuals and businesses, rather than a permanent dependency on someone else.
>
> For independent founders and researchers, intelligence must remain something we can build upon, not merely a service we are permitted to consume.
>
> We cannot solve the problem of uncontrolled intelligence by ignoring the problem of uncontrolled power.
>
> **Apoorv Agrawal**, Founder, AshviTech

## Research methodology and disclosure {#method}

This article combines desk research, primary-source analysis, independent reporting and editorial interpretation.

Claude and ChatGPT assisted with separate research exercises, followed by cross-review, fact-checking and synthesis. Claude Opus 5.6 drafted the article. Both tools are developed by companies examined in this publication, and Opus 5.6 is one of the models discussed.

This publication represents AshviTech's editorial perspective, not that of either AI provider. Responsibility for the final editorial decisions rests with AshviTech. The founder's note is Apoorv Agrawal's own statement.

This research is not an independent model evaluation or a peer-reviewed scientific paper. No outside expert has reviewed it.

**How sources were checked.** Claims were checked against the original sources. Quotations were compared with saved copies. That confirms the words, not that every source is right.

**Our own interest.** Independent. Not sponsored. No affiliate links. AshviTech builds AI products, so it could benefit if businesses follow our advice to depend less on a single provider.

**Limitations: what we do not know**

- How many legitimate researchers the block affects.
- How much weaker public models are because of training-time limits.
- Voyager's selection criteria, eligible countries and prices.
- What June's disruption cost Indian companies.
- Why two official figures for India's GPU hours differ by about 12 times.
- How Chinese researchers and developers see this. Our coverage there is thin.

Facts were checked on 23 December 2026 and may change. We list our sources below for verification and welcome evidence-based corrections: [tell us](/contact) and we will correct the article here.

## Sources {#sources}

These are the documents this article relies on. We opened each one.

**Anthropic**

- [Expanding our safeguards on AI research](https://www.anthropic.com/news/expanding-safeguards-ai-research) (18 December 2026)
- [Claude Opus 5.6 and Sonnet 5.6](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) (21 December 2026)
- [Opus 5.6 and Sonnet 5.6 system card](https://www.anthropic.com/document/claude-opus-5-6-sonnet-5-6-system-card) (December 2026)
- [Fable 5.2 and Mythos 5.2 system card](https://www.anthropic.com/claude-fable-5-2-mythos-5-2-system-card) (November 2026)
- [Risk report updates](https://www.anthropic.com/news/risk-report-updates) (December 2026)
- [An update on independent evaluators](https://www.anthropic.com/news/an-update-on-independent-evaluators) (2026)
- [Policy principles for embedded evaluators](https://www.anthropic.com/news/policy-principles-embedded-evaluators) (2026)
- [Recursive self-improvement](https://www.anthropic.com/institute/recursive-self-improvement) (2026)
- [Statement on Fable and Mythos access](https://www.anthropic.com/news/fable-mythos-access) (12 June 2026)
- [Redeploying Fable 5](https://www.anthropic.com/news/redeploying-fable-5) (30 June 2026)
- [India economic index brief](https://www.anthropic.com/research/india-brief-economic-index) (2026)

**OpenAI**

- [Introducing OpenAI Voyager](https://openai.com/index/voyager/) (21 December 2026)
- [GPT-Ada system card](https://deploymentsafety.openai.com/gpt-ada) (December 2026)
- [Voyager interest form](https://openai.com/form/voyager/) (read 23 December 2026)
- [GPT-Ada private preview](https://github.blog/changelog/2026-12-21-gpt-ada-is-now-in-private-preview-for-github-copilot/), announced by GitHub (21 December 2026)
- [People must remain in control](https://openai.com/index/people-must-remain-in-control-of-the-future/) (30 November 2026)
- [ChatGPT for academic researchers](https://openai.com/index/chatgpt-for-academic-researchers/) (updated November 2026)

**Governments**

- [Press Information Bureau, India](https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2353332&lang=1&reg=3) (2026 review)
- [European Commission action plan](https://digital-strategy.ec.europa.eu/en/library/eu-action-plan-cybersecurity-and-artificial-intelligence) (July 2026)

**Research and evaluation**

- [METR on AI research speed-up at Anthropic](https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/) (November 2026)
- [Epoch AI on open and closed models](https://epoch.ai/data-insights/open-closed-eci-gap) (May 2026)
- [NBER working paper 33139](https://www.nber.org/papers/w33139)
- [Agentic inequality](https://arxiv.org/abs/2510.16853) (read as an abstract)
- [The intelligence gap](https://aisel.aisnet.org/amcis2025/sigadit/sigadit/9) (read as an abstract)

**Reporting and commentary**

- [Moneycontrol](https://www.moneycontrol.com/artificial-intelligence/anthropic-s-ai-research-curbs-could-pose-fresh-challenges-for-india-s-ai-startups-article-14109259.html) (22 December 2026)
- [Analytics India Magazine](https://analyticsindiamag.com/ai-features/indian-llms-2026-scorecard-what-shipped-and-what-stalled) (20 December 2026)
- [CNBC](https://www.cnbc.com/2026/12/20/anthropic-ai-claude.html) (20 December 2026)
- [The Next Web](https://thenextweb.com/news/anthropic-claude-research-block-antitrust-caffarra-lecun) (relaying Bloomberg, 21 December 2026)
- [South China Morning Post](https://www.scmp.com/tech/big-tech/article/3378882/anthropics-claude-research-ban-goes-against-spirit-science-chinese-expert) (21 December 2026)
- [ThePrint](https://theprint.in/india/governance/india-hedges-against-us-curbs-on-frontier-ai-parses-washingtons-access-assurance-carefully/2974519/) (1 July 2026)
- [TechCrunch](https://techcrunch.com/2026/06/13/as-anthropic-suspends-access-to-new-models-india-debates-its-ai-future/) (13 June 2026)
- [The Tribune](https://www.tribuneindia.com/news/business/govt-identifies-20-indigenous-ai-foundation-model-proposals-under-indiaai-mission-parliament/) (22 July 2026)
- [CSDR](https://csdronline.com/blind-spot/eighteen-days-of-dark-the-fable-5-embargo-and-indias-ai-hedge/) (2026)
- [Traictory](https://traictory.com/news/2026-12-22-openai-voyager-gpt-ada) (22 December 2026)
- [Many Futures](https://manyfutures.substack.com/p/weekly-notes-on-ai-policy-and-safety-d63) (21 December 2026)
- [DumpClaude](https://dumpclaude.com/live) (a campaign site with self-reported numbers)

*Product names and marks belong to their owners. Naming a company here does not mean it endorses this article.*
