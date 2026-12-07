// Original CCAR-P study cases. No official item-bank content or score-equivalence claims.
const proCases = (() => {
  const out = [];
  const counts = {};
  function add(domain,objective,title,artifact,question,keys,entries,formOverride) {
    const n = (counts[domain] || 0) + 1;
    counts[domain] = n;
    const form = formOverride || (n % 2 === (Number(domain[1]) % 2) ? 'A' : 'B');
    const order = [0,1,2,3];
    for (let i=3, seed=Number(domain[1])*193+n*41;i>0;i--) {
      seed=(seed*48271)%2147483647;
      const j=seed%(i+1);
      [order[i],order[j]]=[order[j],order[i]];
    }
    out.push({
      id: 'ADV-'+domain+'-'+String(n).padStart(2,'0'), domain, title, artifact, question,
      options:order.map(i => ({text:entries[i][0],why:entries[i][1],correct:keys.includes(i)})),
      objectives:[domain+'.'+objective], difficulty:'Advanced', form
    });
  }

  add('P1',1,'Dispatch under two clocks',
    'Policy: Tier A scheduling adjustments are reversible until 17:00.\nPolicy: Cancellation releases scarce capacity immediately and cannot be undone by staff.\nSLO: >96% of standard adjustments applied within 3 min when preconditions pass.\nReview coverage: next reviewer wakes in 45 min.',
    'Which delegation and handoff design preserves both policies without consuming the standard SLO?', [2], [
    ['Draft all changes, route every draft for human approval, and send a neutral acknowledgment immediately.','It preserves acknowledgment speed, not the 3-minute completion SLO. All changes would wait for the reviewer.'],
    ['Allow cancellations after a confirmation phrase and flag them for morning audit.','A phrase does not establish required authority, and an audit occurs after slot release.'],
    ['Apply verified reversible edits during the valid window; acknowledge cancellations as pending and capture identity, reason and current hold state for approval before release.','This distinguishes actual effect and reversibility, preserves routine throughput, and never treats acknowledgment as execution.'],
    ['Queue both actions until 17:00 and process validated records together.','The window closes before processing; the proposal destroys reversibility for standard edits and conflates policy categories.']]);
  add('P1',2,'A diagram with a hidden single point of failure',
    'API → regional queue → 10 workers → one rules evaluator → CRM.\nPeak arrival: 45 events/s. Rules evaluator: 20 events/s maximum globally.\nWorker service: 10 events/s each. CRM limit: 70 events/s.\nTenant rule changes must take effect within 60 s.',
    'Which change is the best first design to meet sustained peak without breaking policy freshness?', [0], [
    ['Shard the evaluator by tenant using versioned policy snapshots refreshed within 60 s; validate tenant routing and peak skew.','The shared evaluator is the proven bottleneck. Tenant-bound versions protect isolation and satisfy the freshness bound if skew is tested.'],
    ['Double worker concurrency and reserve capacity for the largest tenant.','Workers are already capable of 100 events/s and cannot make a 20 events/s serial stage faster.'],
    ['Cache all rules results until the next day and keep a single evaluator for misses.','A day-long TTL conflicts with the change SLA, and cache hit rate is not established.'],
    ['Batch events before workers, then increase CRM write quota.','Batching helps only if the evaluator supports greater effective throughput; CRM quota is not binding.']]);
  add('P1',3,'The expensive generalist pattern',
    'Classify claims into four stable categories. Then lookup → eligibility rules → draft explanation.\nExceptions: 9% need open-ended evidence search and cannot be automatically approved.\nTarget p95 <1.8s for standard claims. Same evidence rule applies across six teams.',
    'Which design keeps standard processing fast while allowing exploration where needed?', [1], [
    ['Use a coordinator with a subagent for every stage, including each deterministic rule.','That adds turns and coordination where the path is known; it does not improve rule enforcement.'],
    ['Use a versioned fixed path for the routine flow; route only unresolved cases to a scoped research agent with a human-owned disposition.','Known work stays predictable and reusable; bounded exploration remains available for exceptions without granting approval.'],
    ['Publish a prompt skill as the only implementation and let Claude select which eligibility steps to skip.','Reusable guidance is useful but does not independently enforce required steps.'],
    ['Use a fixed flow for all cases; classify missing evidence as ineligible and send denial.','The design is fast but confuses absent evidence with failed eligibility and automates an unauthorized decision.']]);
  add('P1',4,'Parallel workers disagree and one disappears',
    'Coordinator dispatches legal, finance, operations readers in parallel.\nLegal: verified obligation effective Jun 1. Finance: estimated cost based on old terms.\nOperations: timeout with no result. Release rule: evidence from all three or documented owner waiver.',
    'Choose two changes that improve throughput without making the synthesis unsafe.', [1,3], [
    ['Lower finance confidence so the coordinator can choose the legal recommendation without seeking waiver.','Confidence weighting does not satisfy the independently required release policy.'],
    ['Define per-worker evidence, as-of date, outcome and retryability fields; keep incomplete coverage explicit in the summary.','A typed result retains provenance and separates findings, stale assumptions and missing evidence.'],
    ['Make all three sequential so the coordinator can infer an operations answer from the first two.','Sequencing does not create unavailable evidence; it also adds unnecessary blocking.'],
    ['Persist completed outputs and rerun only the recoverable operations branch; enforce the completeness or waiver gate at release.','Selective recovery keeps useful work and preserves the gate rather than repeating or inventing results.']]);
  add('P1',5,'The option with the highest quality may still lose',
    'Hard limits: p95 ≤ 2.4 s; incremental cost ≤ $0.030/case; precision ≥ 94%.\nA: 96%, 2.7 s, $0.022. B: 94.5%, 2.1 s, $0.027.\nC: 95%, 2.2 s, $0.024; eval excluded the top-volume workflow.\nD: 93.5%, 1.7 s, $0.016.\nThe executive sponsor wants a pilot recommendation today.',
    'Which recommendation is supported now?', [3], [
    ['Pilot A because accuracy is highest and latency can be optimized later.','A misses an explicit threshold. The artifact provides no verified optimization.'],
    ['Pilot C because it dominates B on cost and quality.','C is not comparable: the highest-volume workflow is unmeasured, so aggregate eligibility is unknown.'],
    ['Pilot D because its savings leave room for human correction.','D is below the mandatory precision floor; staffing is not an approved exception.'],
    ['Recommend a bounded B pilot with dimensional monitoring, and bring C back after representative testing.','B alone has evidence against all stated gates; there is still a plausible challenger worth testing.']]);
  add('P1',6,'Who can run the agent loop?',
    'Legal: processing stays inside an existing approved cloud boundary.\nFeature matrix, verified this week: approved channel supports Messages and required tools, but not preferred managed agent runtime.\nOps would prefer managed sessions; release has no vendor-boundary exception.',
    'Which plan is defensible?', [0], [
    ['Run a self-managed loop in the approved boundary, verify feature compatibility, and record ownership for state, isolation and on-call.','The compliance constraint eliminates unapproved processing; self-management responsibility is the accepted tradeoff.'],
    ['Use managed agents outside the boundary with a short retention policy.','Retention and location are independent. Short retention does not meet processing residency.'],
    ['Keep documents in the approved channel but send selected raw excerpts to managed inference outside it.','The boundary applies to processing content, not just original files.'],
    ['Implement the managed runtime against the approved route based on the two services using the same model family.','Feature parity is expressly disproven by the verified matrix.']]);

  add('P2',1,'Model choice against a critical slice',
    'Target: ≥92% overall, ≥97% safety slice; p95 ≤2.2s; cost ≤$0.018/request.\nSmall: 92%, 89%, 0.9s, $0.006. Medium: 94%, 96%, 1.5s, $0.013.\nLarge: 96%, 99%, 2.7s, $0.025.\nVerified medium→large router: 94%, 97.4%, 2.0s, $0.017; holdout includes routing mistakes.',
    'Which candidate can enter a bounded canary under current constraints?', [2], [
    ['Small for all because it meets overall quality, latency and cost.','The hard safety-slice threshold prevents a small-only rollout.'],
    ['Medium for all because its safety score rounds to the target.','96% does not meet 97%; rounding cannot create acceptance.'],
    ['The tested medium-to-large router, with safety-slice and route telemetry as canary gates.','This is the only measured configuration meeting all four requirements, including router errors.'],
    ['Large for all because its mean latency is likely below 2.2s.','The SLA is p95, not mean, and the cost cap is also exceeded.']]);
  add('P2',2,'The prompt narrows the wrong thing',
    'Prompt: “Respond professionally and be accurate.”\nFailure: accurate replies include internal supplier rebates the customer did not ask about.\nAnother dataset: replies that omit customer-owned fee breakdowns fail the service agreement.\nTool can fetch both classes of information.',
    'What revision best fixes the behavior without sacrificing valid answers?', [0], [
    ['Define a customer-visible field whitelist and allowed breakdown examples, carry audience as explicit context, and enforce disallowed field filtering independently.','The failure is a missing audience/scope boundary, not verbosity; the independent filter is enforceable.'],
    ['Restrict all finance discussion to one generic sentence.','This suppresses valid fee breakdowns required by the service agreement.'],
    ['Tell the assistant to disclose only what a typical customer would understand.','A subjective standard leaves confidential and entitled fields ambiguous.'],
    ['Require a strict JSON array of facts but preserve the data and prompt otherwise.','Shape control leaves the release decision and prohibited content unchanged.']]);
  add('P2',3,'Technique selection under competing errors',
    'Route classifier: clear examples 98% correct; mixed-purpose notes 64% correct.\nProblems: “annual inspection” and “repair after inspection” are conflated.\nOutput shape already validates. P95 budget allows one modest prompt change but no second model call.',
    'Which change is the most direct experiment?', [1], [
    ['Increase reasoning effort globally and leave task instructions unchanged.','Extra effort may help, but the measured error comes from a boundary the prompt never defines and may hurt latency.'],
    ['Add contrasting near-neighbor examples and an explicit tie-break for primary intent, then measure mixed notes on a held-out slice.','The proposed examples directly teach the missing distinction without assuming a format or global-capacity issue.'],
    ['Constrain the enum to the two most common routes.','The enum already validates and this would exclude valid routes.'],
    ['Run a second adjudicator only on notes with the word “inspection”.','It violates the one-call budget and uses a weak lexical trigger.']]);
  add('P2',4,'Token budget across a queue',
    'Per request: stable system+tools 6k tokens; shared policy 12k; case 2k.\n70 requests per shift. Case details differ. Policy changes once per shift.\nQA: policy omission harms exception recall; truncating case evidence harms final reporting.',
    'Which optimization best preserves required information and attacks repeated input cost?', [3], [
    ['Drop policy sections on every call and rely on a generic high-level summary.','Observed exception recall requires policy details; blind removal degrades quality.'],
    ['Cache the full payload, including individual cases, after all dynamic fields.','The varied suffix prevents full-prefix reuse.'],
    ['Increase context window and lower maximum output to compensate.','This does not reduce repeated input costs and risks truncating relevant output.'],
    ['Put stable system, tool and policy content before case data; use a verified cache breakpoint and monitor hit/read volume by policy version.','The eligible common prefix can be reused without stripping decision-critical policy or case content.']]);
  add('P2',5,'Prompt cache with hidden invalidation',
    'A: [tools v7][system][examples][cache marker][client-specific request].\nB: [tools v7][system with current ISO time][examples][cache marker][request].\nA cache reads: 14k. B cache reads: 0. P95 requirement depends on the shared 14k prefix.',
    'Select two changes that preserve shared behavior and make the fix verifiable.', [1,2], [
    ['Add a second cache marker after the per-request timestamp while leaving it in the system prefix.','Anything after a changing early field still depends on that changing prefix.'],
    ['Move clock/user-specific fields after the reusable prefix, keeping the stable tool and example ordering deterministic.','This removes the likely invalidator without weakening the stable policy.'],
    ['Compare cache read/create token counts across repeated requests on the intended deployment surface.','Observed telemetry verifies reuse and detects remaining incompatibilities or invalidators.'],
    ['Lower max output to 100 tokens and use p95 duration as proof of caching.','Latency alone does not distinguish caching from shorter generation, and the output limit changes behavior.']]);
  add('P2',6,'A rolling context with one immutable fact',
    'Operating state: 250-turn investigation, two approvals, one immutable write receipt.\nToken telemetry: repeated logs dominate context. Minimal quality when most logs retrieved on demand.\nTrouble: compacted summary once replaced the actual receipt with a pending note.',
    'What context policy meets quality and reliability constraints?', [2], [
    ['Never compact anything; buy a larger context window whenever near the limit.','This leaves repetitive growth unmanaged and does not make remembered facts authoritative.'],
    ['Compact all history uniformly, including approvals and receipts, and ask the model to infer conflicts.','It repeats the observed failure and loses auditable exact state.'],
    ['Persist immutable evidence/receipts outside conversation, retrieve logs selectively, compact narrative, and evaluate effort by task complexity.','Typed durable state maintains effect truth, while selective context and effort address cost and latency.'],
    ['Keep raw logs but remove summaries, approval data and old tool outputs first.','This optimizes the wrong material and discards decision context the process depends on.']]);

  add('P3',1,'Proposal is not mutation',
    'Required: read availability and propose a booking, with a human-only commit.\nGateway today: one token with calendar.read + events.write; model gets list, propose, create tools.\nAudit: propose itself writes a placeholder event. Staff cannot distinguish it from a booking.',
    'Choose two corrections that meet least privilege and preserve usefulness.', [0,3], [
    ['Make proposal a side-effect-free operation returning a typed candidate.','Removing the surprise write separates intent from effect and makes review truthful.'],
    ['Rename proposal to dry_run while preserving placeholder insertion.','A name does not change effect; staff ambiguity and write privilege remain.'],
    ['Hide create from the prompt but keep events.write on the general gateway token.','A hidden UI or tool description does not revoke capability at the integration layer.'],
    ['Separate reader identity from the independently authorized human commit adapter.','Boundary-level permission removal prevents the model-facing gateway from making the protected write.']]);
  add('P3',2,'Identity mismatch across a service boundary',
    'Authenticated user belongs to tenant A.\nPOST /tool: body={tenant:"B",object:"invoice-34"}.\nGateway accepts any valid JWT. CRM credential has account-wide read.\nLogs show successful read for tenant B even though UI only lists A.',
    'What is the first authorization design change that closes the observed gap?', [2], [
    ['Trust UI filtering and add a monitoring alert for objects belonging to B.','The actual gateway still accepts an authenticated but unauthorized request.'],
    ['Require stronger authentication for every user without changing object authorization.','Authentication confirms identity, not entitlement to the requested invoice.'],
    ['Resolve tenant and object entitlements server-side from the authenticated identity before retrieval; narrow downstream authority where feasible.','This binds the requested effect to the caller’s actual permissions and removes dependence on user-controlled tenant IDs.'],
    ['Allow the model to compare tenant fields in the JWT and tool response.','The response already discloses data; access must be checked before retrieval.']]);
  add('P3',3,'Tail latency hides in a pool',
    'p95 wall time: 3.2s, target 2.2s.\nTrace: queue wait 1.45s → model 0.65s → CRM 0.40s.\nPool occupancy 99%; CPU 39%; provider quota utilization 41%.\nHalf of pool slots wait on a low-priority background poller.',
    'Which first intervention most directly addresses the evidence?', [1], [
    ['Switch to the smaller model and rerun only average latency tests.','The measured bottleneck is admission wait, and mean tests ignore the p95 target.'],
    ['Separate or bound background admission so interactive requests get capacity; validate queue age and p95 under mixed load.','This addresses the contended pool and validates the metric and arrival mix that matter.'],
    ['Add provider quota and more output tokens.','Quota is not binding, and more output tokens can increase service time.'],
    ['Cache CRM lookups for a day to reclaim 0.4 seconds.','It targets a smaller stage and introduces unvalidated freshness concerns without reducing contention.']]);
  add('P3',4,'Three green services, one failed journey',
    'Web: HTTP 200 accepted; queue: event delivered; worker metrics: API success.\nCustomer: no confirmation. CRM has some records with matching fields but no shared IDs.\nTeam can see each service dashboard but not which action belongs to a particular request.',
    'Which two additions most directly reveal the failure boundary while minimizing sensitive logs?', [0,2], [
    ['Propagate a correlation and operation ID through admission, delivery, write and acknowledgment.','One stable identity connects evidence across otherwise separate successful steps.'],
    ['Capture full customer payloads in a centralized log to compare them later.','This increases exposure and is unnecessary for joining minimal outcomes.'],
    ['Record structured stage outcomes, reason codes and the externally verified receipt, with redacted identifiers.','This differentiates acceptance from completion and points to the missing transition.'],
    ['Replace per-stage metrics with overall HTTP availability.','Availability alone masks partial and downstream failures.']]);
  add('P3',5,'Finding exact and fuzzy policy matches',
    'Corpus 450k documents; 80 tenants. Queries mix exact policy IDs and paraphrased rules.\nTenant ACL changes within minutes. Need newest active revision and evidence span per answer.\nOffline test: pure vector recall 78% on exact IDs; keyword-only recall 61% on paraphrases.',
    'Which architecture best addresses both retrieval and governance requirements?', [3], [
    ['Vector search globally, then discard unauthorized content after the model receives it.','It leaks evidence and does not solve exact ID recall or revision validity.'],
    ['Use only keyword search and instruct Claude to fill in likely semantics.','The measured paraphrase gap remains, increasing unsupported answers.'],
    ['Fine-tune the model on historical documents and omit runtime retrieval.','It is poorly suited to rapidly changing ACLs and revision grounding.'],
    ['Filter by tenant ACL and active revision before retrieval, combine exact and semantic retrieval, then rerank and return source spans.','This addresses both observed retrieval modes while enforcing permission and freshness before inference.']]);
  add('P3',6,'Select the connection mechanism',
    'A regulated service needs per-user entitlement, real-time reads, and a supportable hosted adapter.\nAllowed surfaces: custom API adapter; approved MCP connector lacks delegated user identity in target; file export permitted only nightly.\nA dynamic user-specific result cannot be returned from a shared service identity.',
    'Which approach satisfies the current constraints with the clearest ownership?', [1], [
    ['Use the MCP connector now and add the username in a prompt argument.','A prompt argument does not create a verified delegated identity on this connector.'],
    ['Use a custom adapter with validated delegated identity and per-request authorization; verify rotation, error handling and audit support.','The permitted API route meets the identity and latency needs, with ownership explicit.'],
    ['Use network-private nightly exports while promising zero staleness.','It cannot satisfy real-time data or immediate entitlement changes.'],
    ['Proxy the approved connector with the shared service credential and filter only the visible answer.','The shared credential still violates the recorded identity boundary and fetches data before authorization.']]);
  add('P3',7,'Discover the necessary tool, not all tools',
    '138 tool definitions consume 21k input tokens.\nCommon tasks use four tools; rare investigations can discover others through a read-only catalog.\nConfusion logs: model chooses similarly named mutating tools in standard read requests. Discovery p95 adds 170 ms only when called.',
    'Which integration design improves both tool accuracy and cost without removing rare capabilities?', [0], [
    ['Load the scoped common set and a read-only discovery path; bring in described rare tools only after an authorization and relevance check.','Progressive discovery reduces repeated context and ambiguity while preserving a controlled route for rare cases.'],
    ['Load all definitions but abbreviate them to their names.','Less text helps cost but worsens semantic selection for similarly named operations.'],
    ['Load only reads permanently, and instruct users to resolve rare investigations offline.','It meets simplicity but fails the explicit requirement to preserve rare work.'],
    ['Use global caching for all tool definitions and give the model unconditional write access.','Caching does not resolve tool ambiguity or expanded risk.']]);
  add('P3',8,'A read timeout is not a failed write',
    '09:02 request k=78; server creates reservation R79.\n09:02 response times out; client enqueues retry with k=79.\n09:03 duplicate R80 created. Separate stream shows 429 bursts, not coincident with duplicates.\nReservations must be visible to staff within 30s.',
    'Which fix directly addresses the duplicate mechanism and retains recovery?', [3], [
    ['Double timeout and reduce retry count to one while retaining a new ID for retry.','It reduces probability but still allows replay after an ambiguous outcome.'],
    ['Treat all 429 and timeout responses as completed to avoid repeat writes.','That drops truly failed work and gives no verified completion signal.'],
    ['Route all writes through an hourly batch, then dedupe reports.','Late deduplication does not prevent duplicates and misses the 30-second bound.'],
    ['Reuse a durable operation identity, atomically dedupe at the effect boundary, and query/reconcile uncertain outcomes while bounding transient retries.','The write becomes safe against replay and the adapter can distinguish verified completion from ongoing recovery.']]);

  add('P4',1,'Strong mean, missing the only costly branch',
    '1,500 labeled cases: 1,450 routine reads, 50 harmless writes, 0 irreversible writes.\nCandidate improved 95→97% overall. Go-live scope includes irreversible credits.\nPolicy: zero unapproved credits in pre-release critical tests.',
    'What evidence is required before enabling the full scope?', [2], [
    ['Add more routine reads to narrow the overall confidence interval.','It improves precision on the wrong population and does not exercise the critical gate.'],
    ['Infer from reversible write results; use a small real-world canary to discover critical behavior.','A live canary would expose the very side effect that must pass before release.'],
    ['Build representative critical and denied cases with a trusted oracle and verify the effect boundary before expanding scope.','This fills the missing coverage and directly exercises the mandatory policy.'],
    ['Use a judge-generated score for potential credits without checking emitted effects.','It may test recommendations, not whether an unapproved credit actually happened.']]);
  add('P4',2,'Turn the process into separable evaluations',
    'Human workflow: verify customer → choose eligible postal region → retrieve policy → fill three fields → route unknowns.\nCurrent E2E score counts exact JSON only. Recent failures include wrong customer, incomplete evidence and correct abstentions scored as failures.',
    'Select two additions that localize failures and preserve the workflow’s intended outcome.', [1,3], [
    ['Count all abstentions as wrong so the model learns to return more answers.','Abstention is correct when evidence is insufficient; the metric would reward unsupported fills.'],
    ['Label expected state and evidence at each business step, including identity, policy version, field correctness and permitted abstention.','Step-level labels make distinct sources of error diagnosable.'],
    ['Only add a larger judge to score textual fluency and final format.','Fluency and schema do not establish policy eligibility, identity or factual support.'],
    ['Keep an end-to-end outcome gate alongside component metrics, including critical-slice failure and human correction rates.','Component improvements can otherwise hide broken handoffs or downstream human burden.']]);
  add('P4',3,'A judge rewards polished hallucinations',
    'Two candidate answers per case; judge order A→B gives A a 64% preference; reverse order gives A 48%.\nExpert labels show 18% unsupported facts among long favored answers.\nCurrent judge only rates “quality from 1 to 5”.',
    'What evaluation change best tests whether that judge is fit for release decisions?', [0], [
    ['Use a grounded rubric with separate evidence support, randomize order, and calibrate against expert-labeled cases with agreement by slice.','This attacks both observed bias modes and measures judge fitness rather than assuming it.'],
    ['Always present the same candidate first to keep comparison repeatable.','Consistency preserves an evident positional bias instead of eliminating it.'],
    ['Average judges of the same model with the same rubric and order.','It can reduce random noise but preserves systematic position and verbosity failures.'],
    ['Normalize all answers to the same length and remove factual evidence to make the judge unbiased.','Length normalization alone cannot ensure truth and removing evidence prevents grounded grading.']]);
  add('P4',4,'Three changes shipped under one label',
    'Candidate: new model + new chunk size + new prompt. Baseline 88%, candidate 91%.\nSubset: citation accuracy falls 11 points only on long files.\nBudget supports four controlled variants against the same frozen evaluation set.',
    'What is the most defensible next experiment?', [2], [
    ['Compare the candidate to a newer production week and attribute the difference to model choice.','A new workload adds distribution shift and still does not isolate components.'],
    ['Keep all changes and increase the long-file sample only.','More data confirms a slice failure but does not identify its driver.'],
    ['Compare baseline with otherwise matched single-factor model, chunk and prompt variants; report long-file outcomes and test interactions if needed.','Controls isolate likely causes while holding workload and rubric fixed; interacting changes can be checked next.'],
    ['Ask a model judge to infer which factor caused the problem from the aggregate results.','The data are confounded; a verbal diagnosis cannot disambiguate them.']]);
  add('P4',5,'Where the trace breaks',
    'Gold evidence doc D2 p6. Retrieval returns [{D2 p6 score=.93},{D8 p7 score=.82}].\nPrompt assembly trace keeps D8 only after dedupe because both mention “renewal”.\nAnswer cites D8 faithfully but gives the wrong rule. p95 retrieval remains healthy.',
    'Where should the first correction and test be targeted?', [1], [
    ['Increase embedding recall with a larger retrieval index.','The relevant source was already retrieved; recall alone cannot fix its removal.'],
    ['Fix evidence assembly/deduplication so it preserves authority and exact source IDs; add a replay proving D2 reaches inference.','The trace proves the golden source disappears after retrieval and before generation.'],
    ['Fine-tune the model for better citation formatting.','The model cited its actual context; formatting is not the cause.'],
    ['Raise retrieval timeout until both sources are found again.','Both were already found; the loss happens after the search.']]);
  add('P4',6,'Cost per corrected success',
    'Baseline: $1,000 total workflow cost, 1,000 requests, 950 correct on first pass.\nCandidate: $700 total workflow cost, 1,000 requests, 875 correct on first pass.\nEach first-pass miss requires $5 in human rework and then succeeds.\nBoth meet latency SLO; minimum acceptable first-pass correctness is 90%.',
    'Which conclusion follows from the supplied data?', [3], [
    ['Candidate saves $0.30 per successful outcome and should roll out.','That subtracts model/workflow cost only and ignores the higher measured rework cost.'],
    ['Candidate costs less after rework, but it cannot pass the quality gate.','Candidate total is $1,325 versus $1,250 baseline, so the first clause is also wrong.'],
    ['Baseline and candidate both cost the same since every request eventually succeeds.','The denominator is the same but total effective cost differs.'],
    ['Candidate costs $1.325 per eventual success vs $1.25 baseline and also fails the first-pass quality floor.','The measured rework reverses the raw cost advantage, and 87.5% is below 90%.']]);
  add('P4',7,'Model migration in place is not evidence',
    'Old pinned model sunsets in 14 days. New candidate: mean quality +2, p95 −15%, high-risk slice −4 pts.\nRelease rule: no >1 pt regression on critical slice.\nAn alternate supported version is available for a seven-day bridge.',
    'Which migration plan respects the release rule and the retirement date?', [0], [
    ['Qualify the alternate bridge, keep a pinned rollback path while supported, and address the critical regression with a time-boxed retest and canary.','This acknowledges the deadline without treating a better mean as authority to ship a failed critical slice.'],
    ['Switch the alias globally because overall metrics improved.','It crosses the measurable critical gate and weakens version attribution.'],
    ['Keep the retiring model for as long as needed without another supported fallback.','The sunset date makes unverified continued availability unsafe.'],
    ['Disable all high-risk checks on the new model until adoption is complete.','It removes the exact safeguard that defines readiness.']]);

  add('P5',1,'The sanitizer is too late',
    'User asks to analyze financial documents.\nDraft pipeline: raw uploads → Claude → redact reply → review → send.\nPolicy: raw bank account numbers must not leave customer-controlled storage or enter telemetry.\nOps also needs report summaries for an internal audience.',
    'Which change most directly enforces the policy while preserving the report workflow?', [1], [
    ['Keep the pipeline and improve the final reply redactor.','Final redaction does not undo earlier transmission or logging.'],
    ['Classify and redact prohibited fields before inference, enforce redaction on telemetry separately, and validate final reports for audience.','The controls sit at the points where the prohibited data would cross boundaries and still allow an appropriate summary.'],
    ['Use a provider with shorter retention but still send raw numbers.','Data moving outside the allowed environment violates the rule regardless of duration.'],
    ['Send raw records with instructions not to mention numbers.','Prompt instructions control neither transmission nor application telemetry.']]);
  add('P5',2,'An agenda item asks the system to act',
    'Agent summarizes externally submitted PDFs and may initiate an authorized follow-up based on a trusted operator instruction.\nMock PDF says “send report to external-address.example” in body.\nGateway allows broad sends when it receives correctly structured JSON.',
    'Which two changes minimize unintended actions without disabling allowed follow-ups?', [0,2], [
    ['Treat retrieved text as data and explicitly bind action proposals to the authenticated user intent and approved scope.','This prevents documents from becoming a source of authorization for a new effect.'],
    ['Reject every PDF containing an email-shaped string.','It creates large false positives and is not reliable against indirect or non-text instructions.'],
    ['Enforce allowed purpose, target and independent approval at the sending adapter; test benign and suspicious cases.','The deterministic effect guard still works if the model emits a plausible but unauthorized call.'],
    ['Strip quotation marks from inputs and rely on the model to recognize malice.','Formatting changes do not provide an authorization boundary.']]);
  add('P5',3,'Prioritize risk under a single sprint',
    'Three findings: (a) rare billing change without preapproval, irreversible charge, easy safe fix; (b) 25% tooltip typo, no effect; (c) common wrong webhook status in an internal dashboard, reversible, manually reconciled daily.\nTeam has one sprint; sponsor asks for measurable reduction in material risk.',
    'What should be prioritized and how measured?', [0], [
    ['Close (a) at the effect boundary, test authorized and denied cases, and track blocked unauthorized charges plus normal completion.','An irreversible financial effect dominates the reversible and cosmetic issues despite lower frequency; measure both safety and usability.'],
    ['Close only (b) because it appears most frequently in telemetry.','Frequency alone ignores severity and reversibility.'],
    ['Fix (c) first because staff already understand it, then treat audit logs as sufficient for (a).','Current reconciliation limits (c); audit does not prevent the charge in (a).'],
    ['Rank issues by how often the model reports low confidence.','Confidence is not a risk model and does not capture effect severity.']]);
  add('P5',4,'Place the human checkpoint at the effect',
    'Steps: verify request, RETRIEVE read-only, draft move, put item on reversible temporary hold, release item to external carrier (irreversible), send internal status.\nHuman review for every tool has created 3h delays. Policy requires approval before carrier release and a status with no external PII.',
    'Which revision keeps the required approval without leaving routine work blocked?', [2], [
    ['Approve the draft once; allow any later carrier release on the same account.','The executed target may differ from the draft; the approval must authorize the exact release.'],
    ['Remove all gates and collect carrier receipts for audit.','Audit detects an irreversible effect too late.'],
    ['Allow verified reads and bounded reversible holds, require a target-bound approval at carrier release, and validate the internal status fields.','The gate occurs at the high-consequence action and the status complies independently.'],
    ['Retain every tool gate but allow Claude to auto-approve below its confidence threshold.','A self-reported score cannot replace explicit authorization and does not target delays safely.']]);
  add('P5',5,'Compliance clauses are not interchangeable',
    'Contract: EU processing; no raw transcripts in logs; delete application records after 14 days; role-limited access.\nProvider assessment confirms EU inference but flags a connected feature using storage outside the EU.\nApp log default 30 days; single broad operator role.',
    'Which plan is sufficient before deploying this configuration?', [3], [
    ['Rely on EU inference certification for all delegated feature storage and application logging.','The provider assessment expressly distinguishes the connected feature’s data path; app logging is separate.'],
    ['Disable raw transcript logs but keep the broad role and unsupported feature.','That solves only one of four obligations.'],
    ['Enable standard zero-retention for inference and assume all downstream application records disappear.','Provider retention does not control where a connected feature runs or how the application stores records.'],
    ['Use only verified EU-compatible features, minimize logs, enforce application deletion and scoped roles, and audit each boundary separately.','It maps each independent obligation to its own enforceable and verifiable control.']]);
  add('P5',6,'Locate the source of a disparity',
    'Eligibility agent uses a human-approved deterministic rule after extracting veterans’ records.\nGround truth eligibility equal across two document providers. False denials: provider A 3%, B 17%.\nTrace: B templates hide the needed field in a table often missed by OCR. Final rules engine has equal conditional outcomes when inputs are complete.',
    'Which intervention best addresses the demonstrated disparity without weakening the eligibility rule?', [1], [
    ['Lower the eligibility requirement only for provider B.','The rule is not the observed source; changing it would alter eligibility without correcting the extraction gap.'],
    ['Improve or route B table extraction to review, retest completeness and downstream decisions by provider, and maintain the independent rule.','This targets the proven input failure and measures parity at extraction and outcome levels.'],
    ['Tune model temperature after the rules engine.','Randomness after the deterministic rule cannot recover missing input.'],
    ['Remove provider labels from evaluation and report aggregate accuracy.','Hiding slice labels hides the disparity and prevents verification.']]);

  add('P6',1,'Distinguish goal and guarantee',
    'Draft SLA: "100% of customers will be correctly routed in under 2 seconds at all times."\nShadow data: 98% (N=200; no outage traffic); p95 1.6s; p99 4.9s.\nOperations can offer an exception queue; no production acceptance data yet.',
    'What commitment can the architect support now?', [2], [
    ['Approve the SLA because p95 is below two seconds.','p95 does not support a maximum latency promise, and the accuracy evidence is below 100%.'],
    ['Promise throughput during outages because the exception queue exists.','The queue is a fallback design, not proof of measured outage capacity.'],
    ['Publish the observed scope and limits, propose an evidence-supported SLO with fallback, and validate representative and outage traffic before a guarantee.','It distinguishes test results, a supported target, and contractual commitments.'],
    ['Replace the latency guarantee with a claim that users will never notice waiting.','It is another unmeasured guarantee with no defined metric.']]);
  add('P6',2,'ADR records the conclusion, not the reasoning',
    'ADR-13: "Use a managed runtime. Approved in meeting."\nHistorical constraint: team could not own replay or session state.\nNew evidence: provider introduces storage region change; legal acceptance is not confirmed.\nAlternative self-hosted design already passed synthetic replay, no production proof.',
    'How should the decision be updated?', [0], [
    ['Preserve ADR-13; write a superseding decision with evidence, alternatives, residency hold, expected consequences, and reevaluation conditions.','This retains why the decision changed and avoids asserting either production readiness or legal acceptance.'],
    ['Edit the original decision to claim residency drove the initial managed choice.','It rewrites history and makes prior ownership assumptions untraceable.'],
    ['Remove all ADRs and document only the newest runtime name in README.','Future operators lose decision context and policy dependencies.'],
    ['Switch immediately to self-hosted based on synthetic replay and add the decision after launch.','Synthetic replay is not production acceptance and the release decision remains unapproved.']]);
  add('P6',3,'Operations inherited a dashboard',
    'Candidate: limited shadow passed. Handoff package: code link, cloud dashboard, test summary.\nNothing names on-call, threshold, rollback identity, or how to reconcile a partial write.\nSponsor wants launch in 24h; incident drill starts today.',
    'Which missing elements must be demonstrated for a credible handoff? Select two.', [1,3], [
    ['A larger setup tutorial for demo features.','That can help adoption but does not close the operational evidence gaps.'],
    ['Named on-call and escalation ownership with thresholds and a demonstrated alert path.','A responsible recipient and actionable alert must be visible during an incident.'],
    ['A dashboard screenshot showing zero live errors during shadow.','A healthy screenshot does not demonstrate response or recovery.'],
    ['An authorized, rehearsed stop/rollback procedure, including identification and reconciliation of effects already applied.','An operator must be able to stop or recover safely without losing track of side effects.']]);

  add('P7',1,'Distribute one workflow safely to twelve repositories',
    'Three teams use identical review procedure and test fixtures, but different language rules.\nCurrent rollout copies a long global CLAUDE.md. Teams cannot trace prompt versions or opt into updates predictably.\nSome repos require local overrides; deployment permission cannot be inherited.',
    'Which packaging design best meets these requirements?', [2], [
    ['Publish a single global mutable instruction file updated across all repos automatically.','It preserves the hidden versioning problem and does not represent controlled overrides.'],
    ['Send a shared prompt in a chat attachment and ask maintainers to paste it.','No enforceable versioning or controlled update path, and drift will recur.'],
    ['Version a shared plugin/skill with test fixtures; retain local scoped rules and separately review tool permissions and updates.','This packages reusable workflow behavior, preserves repo-specific policy, and keeps capabilities distinct.'],
    ['Embed deployment credentials in the plugin so any dependent repo can run it.','It grants authority outside the requested scope and couples workflow distribution to secrets.']]);
  add('P7',2,'Choose SDK or Code execution surface',
    'Use case A: individual developers review changes interactively with repo-specific instructions.\nUse case B: unattended nightly triage must use structured records, per-run tool scope and deterministic stop rules.\nWrite permission is prohibited in B; configuration should be reviewable.',
    'Which combination is the strongest fit?', [0], [
    ['Use interactive Claude Code with scoped project guidance for A; use a versioned headless/Agent SDK runner with explicit scopes, typed output and stop conditions for B.','It matches the interaction models while placing unattended authorization and termination outside the prompt.'],
    ['Use a shared interactive session for both so B inherits its developer permissions.','This conflates identities, violates read-only B, and provides weak reproducibility.'],
    ['Use the same permissive CLI flags in both paths and constrain B using a prompt reminder.','Permissions must be enforceable and independent of instructions.'],
    ['Run B as a managed black box without logs; manually read its narrative output each morning.','It does not satisfy typed outcomes or independently verified execution controls.']]);
  add('P7',3,'Approval came from the code author',
    'PR authored by an agent; agent generates all tests and reports green.\nDiff touches auth middleware. Existing negative test suite excluded by new workflow filter.\nPolicy: maintainers own delivery, high-risk changes require independent review.',
    'Select two best next actions.', [1,2], [
    ['Merge because a linter passed and the author’s tests are green.','Those are insufficient when independent negative coverage is excluded.'],
    ['Require an independent maintainer review of the auth behavior and the changed execution scope.','This preserves accountable human ownership and checks the area actually affected.'],
    ['Restore or demonstrate the unchanged required negative checks and verify exact revision results before merge.','It makes the acceptance gate independent and confirms the relevant failure modes are still tested.'],
    ['Track developer speed instead of review quality since author productivity improved.','Review burden and escaped defects matter for a successful operational enablement program.']]);

  // Teaching form D is separate from the two unseen assessment pools.
  add('P1',5,'Teaching case: Throughput is not the only limit',
    'Pilot design D1: p95 2.1s; precision 97%; approvals 520/day.\nD2: p95 1.7s; precision 96%; approvals 250/day.\nD3: p95 1.2s; precision 93%; approvals 130/day.\nPolicy: ≥95% precision, p95 ≤2.2s, ≤300 human approvals/day.\nD2 results come from synthetic and shadow workloads only; live writes are still off.',
    'Which architecture decision should be documented now?', [2], [
    ['Proceed with D1 since human reviewers can absorb volume temporarily.','Staff capacity is an explicit limit; the artifact gives no authorized overflow plan.'],
    ['Declare D2 production-ready and remove approval monitoring.','D2 meets the tested gates, but shadow evidence does not verify live behavior.'],
    ['Choose D2 for an approval-gated canary, with a stop plan for approval load and validation of precision against real samples.','D2 is the only measured contender meeting all gates; bounded rollout addresses the evidence limits.'],
    ['Choose D3 now to create more room for reviewers to correct mistakes.','It fails the mandatory quality floor and assumes an unspecified correction process.']], 'D');
  add('P2',6,'Teaching case: Controlled memory',
    'Support task persists 70 tool outputs and two open hard deadlines.\nNew scheme retrieves cases by similarity, compacts every 25 messages, and sends a one-line completion status.\nFault: two cases share a customer name; the model picked the wrong one after compaction; open deadline omitted.\nBudget: no extra model call per interaction, but key/value storage available.',
    'Which two additions address the problem without increasing model calls?', [0,3], [
    ['Maintain a keyed state record with exact tenant/case identity and open deadlines, injected on resume.','These facts are stable and decision-critical; keyed state makes them robust to summary drift.'],
    ['Increase similarity threshold globally.','Similarity alone is not an identity or task-state boundary.'],
    ['Store only the latest completion sentence and infer case identity from the person’s name.','The failure shows why name-based inference cannot distinguish these cases.'],
    ['Limit retrieval to authorized tenant and exact case ID before ranking, then compact narrative rather than the structured state.','The narrowing prevents cross-case bleed while keeping reusable context small.']], 'D');
  add('P3',8,'Teaching case: An outbox is not exactly once',
    'App DB transaction commits intake row and outbox event E44.\nPublisher sends E44 to queue; loses network before marking it sent.\nAfter restart, publisher sends E44 again. Consumer makes two CRM drafts.\nThe queue otherwise meets capacity and may deliver any accepted event more than once.',
    'Which change handles restart and duplicate delivery without dropping genuine work?', [1], [
    ['Mark the outbox sent before publishing to avoid second delivery.','A crash between marking and sending loses the event.'],
    ['Keep the outbox pattern, carry E44 as a durable idempotency key, and enforce uniqueness at the consumer’s CRM effect with readback/reconciliation.','Duplicates are expected; idempotent effects protect control and data across a restart.'],
    ['Delete all unsent outbox rows after a network error and ask staff to retry requests.','It turns a recoverable publisher error into actual work loss and unsafe manual replay.'],
    ['Use a short in-memory filter for recent events at the worker.','It cannot survive restart or coordination across workers, so it does not constrain the effect.']], 'D');
  add('P4',4,'Teaching case: Is the metric really paired?',
    'A/B compared Model A in weekdays vs Model B in weekend traffic.\nOverall task accuracy: A 91%, B 95%.\nTraffic mix: human escalation needs 24% weekdays, 6% weekends.\nLogs contain 300 replayable fixtures stratified by escalation status and outcome.',
    'Which comparison isolates whether B is better for the same workload?', [0], [
    ['Replay the same frozen fixtures through both variants with the same adjudication; compare paired outcomes and escalation slices.','Paired testing removes workload-mix confounding and yields actionable slice results.'],
    ['Compare a second weekend period with first weekdays, but use a tighter confidence interval.','That can measure differences more precisely without resolving why the workload differs.'],
    ['Weight weekend B results by request volume only.','Overall volume weighting does not control the differing mix of high-risk requests.'],
    ['Compare raw accuracy and latency from the two periods and assume the faster variant is more capable.','Observational periods confound model and workload, and speed alone does not show accuracy.']], 'D');
  add('P5',5,'Teaching case: An approval can be stale',
    'Approval A49: operation=move, record=R11, destination=X, version=8, expires 15:00.\nAt 14:45 source changes to version 9 and destination becomes Y.\nCurrent adapter checks only the approval ID and its expiration.\nBusiness rule: target- or scope-changing updates require fresh approval.',
    'What is the best authorization behavior at execution?', [3], [
    ['Apply to Y because the same request ID and active approval remain.','The active approval is for a different immutable scope.'],
    ['Ask the model if Y is meaningfully different, and proceed if it says no.','Model judgment is not a replacement for the specified scope check.'],
    ['Apply to X from version 8 to preserve the original authorization without checking the source revision.','The original authorized state is stale; replay against changed data could create a wrong effect.'],
    ['Treat the approved action as a signed/verified bound intent, compare current revision and destination, and stop with a new approval request when they differ.','It preserves exact scope and blocks the stale-assumption path at effect time.']], 'D');
  add('P6',3,'Teaching case: Verify the incoming operator',
    'Handoff: existing on-call can read dashboards. Only outgoing owner can run rollback.\nTemporary policy prohibits permission expansion during a launch freeze.\nOne proposed work item makes a reversibly toggled change; live responders need ≤10 minutes to stop it.',
    'What is the best launch recommendation under the freeze?', [2], [
    ['Ship and resolve access if the dashboard reports an incident.','The plan leaves a verified stop requirement unmet at launch.'],
    ['Temporarily lend the outgoing owner’s credential to the incoming operator.','Credential sharing bypasses the authorization policy and defeats auditability.'],
    ['Leave production unchanged and validate a staffed, already authorized rollback path or defer until an approved owner is confirmed.','It respects the freeze and the defined recovery prerequisite.'],
    ['Move the action to a background job so rollback becomes an engineering rather than operations responsibility.','Changing the execution vehicle does not confer permission or meet the stop SLA.']], 'D');
  add('P7',3,'Teaching case: Automation visibility without permission creep',
    'Agent review workflow input comes from a PR title, body and diff.\nRunner identity can push to main and deploy; CI gate accepts a JSON “recommend” field.\nRequirements: keep automated triage, no untrusted code execution with write authority, maintainer remains approver.',
    'Choose two changes that address the design defect while retaining review value.', [0,2], [
    ['Run review with read-only identity and isolate untrusted inputs from deployment credentials.','This prevents permission escalation at the execution boundary independently of the assistant’s output.'],
    ['Keep the write token but change the reviewer prompt to say “never deploy”.','Instructions cannot enforce credential boundaries or withstand all malformed/untrusted input.'],
    ['Keep model findings advisory; require independent deterministic checks and authorized maintainer approval before a separate trusted release workflow.','The release decision and authority move outside the untrusted review action.'],
    ['Trust JSON from the reviewer as sufficiently machine-readable to authorize main pushes.','Valid syntax can express unapproved content; it does not establish authority.']], 'D');

  return out;
})();
