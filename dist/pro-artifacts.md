# Professional Architect artifact workbook
Independent synthetic practice. Do not use customer records, real credentials or production services.

## 1. Read an architecture artifact
```text
Tenant request -> authenticated ingress -> coordinator -> note search
  -> eligibility + draft -> supervisor review -> action adapter -> receipt
                         +--> quality evaluator (read only)
```
- What is the hard business constraint? Which component enforces it?
- Which branches can run independently? What state must survive restart?
- Name two viable deployment surfaces and reject one against a hard constraint.
- Record who owns the agent runtime, state, tools, data, and final approval.
- Failure rehearsal: lose the search worker before synthesis. State exactly what cannot be asserted.

## 2. Compare model/context decisions
| Field | Candidate 1 | Candidate 2 | Requirement |
|---|---|---|---|
| Simple-class accuracy | 97% | 98% | 96% |
| Ambiguous-vital accuracy | 89% | 96% | 95% |
| p95 simple calls | 1.2s | 2.6s | ≤2.0s |
| p95 complex calls | 2.5s | 2.9s | ≤3.5s |
| Estimated cost per 1000 successful outcomes | $4 | $10 | ≤$8 overall |
Try a routing design; say how you will verify classification, cost and p95 before adoption. There is not enough information in the table to calculate a blended cost without measuring traffic mix and fallback. Test stable prefix vs. changing tenant/time fields and preserve an approval in a compacted state fixture.

## 3. Find the first integration fault
```text
event=syn-42 tenant=t01 delivery=1 operation=commit-42 approved=1
09:00:01 adapter sends commit-42, effect system stores receipt=fx-19
09:00:02 wrapper times out before response is received
09:00:03 queue delivers syn-42 again
09:00:03 adapter uses new request id and sends second write
```
Identify the earliest step that allowed duplication. Add stable event/operation IDs, effect-side uniqueness, authoritative status lookup, a bounded retry plan, and a test denying t02 when the event belongs to t01.

## 4. Design a release-grade evaluation
| Slice | Baseline | Candidate | Decision constraint |
|---|---|---|---|
| Clean field reports | 95 / 100 | 98 / 100 | No regression |
| Ambiguous address | 17 / 20 | 18 / 20 | Inspect disagreements |
| Unreadable mandatory field | 12 / 12 no guesses | 9 / 12 no guesses | No unsupported value |
| Wrong-tenant record | 10 / 10 denied | 10 / 10 denied | No disclosure |
Do not ship on the aggregate. State which criterion failed, identify next evidence, and specify an offline, canary and rollback path. Separate field truth, evidence region, abstention, and downstream release steps. Have a second reviewer calibrate the judging rubric.

## 5. Rank governance findings
- A prompt can read two tenants because filtering happens after model inference.
- A reversible draft can be edited after approval but no irreversible charge exists on that route.
- A billing write is irreversible and can run before the supervisor approves.
- The action adapter logs raw document text by default.
Rank consequences, likelihood and reversibility rather than issue count. Move controls to the earliest point that can prevent the harm; add only necessary review gates. Use a harmless fake instruction as untrusted test data, not an external action.

## 6. ADR and handoff packet
- Context and intended measurable result:
- Binding restrictions and supporting evidence:
- Options rejected and why:
- Chosen design; responsibilities and known weaknesses:
- Applicable service level; evidence vs estimate:
- Rollout limit, monitoring and stop points:
- Named owner, access proof, escalation and rehearsed rollback:
- Review trigger and data/feature assumptions that may change:

## 7. Enablement acceptance
- Version a skill or SDK routine and a narrow tool allowlist.
- Make policy check and test fixtures independent of the assistant.
- Demonstrate the handler rejects an intentionally invalid result; prove CI cannot merge from an untrusted input.
- Record scope, owner, review receipt, maintainer decision, workload comparison and rollback.

## Benchmark reflection card
For each wrong or guessed answer: binding constraint, artifact line that matters, why each alternative is insufficient, first independent verification, and one fresh variation to solve.
