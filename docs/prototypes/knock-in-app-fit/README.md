# THROWAWAY — Knock in-app fit

Question: can the provisioned Knock Free / Development environment support
Cadence's immediate in-app creation, later-visit backlog, authenticated recipient
isolation, and authoritative notification read state without email?

This is disposable vendor validation, not production integration or a final UX.
It belongs only on `prototype/knock-in-app-fit`; do not merge it.

## Inspect

Double-click `knock-in-app-fit.prototype.html`. It is self-contained, includes
only sanitized captured observations, and makes **zero network requests or sends**.
Use the guided walkthroughs or free-exploration buttons. Missing observations
are labelled missing, never simulated successes.

`observations.json` is the underlying evidence. The HTML embeds the same data.

## Revisit without sending

Requires Node 22+ and the existing private, gitignored `.env` from setup:

```bash
node scripts/knock-in-app-fit.prototype.mjs revisit /absolute/path/to/private/.env
```

This reads the two synthetic profiles/feeds with newly signed tokens, checks the
same item identities/read state, repeats access-denial checks, and updates the
sanitized observations/HTML. It sends no new notifications.

## Original capture — do not repeat

The human checked current Free allowance and approved **two messages maximum**.
The human created and committed `wf-cadence-in-app-fit-v1` in Development with
exactly one in-app feed step and static synthetic content. No dashboard test sends,
email, batching, delay, or promotion to Production.

The original invocation was:

```bash
node scripts/knock-in-app-fit.prototype.mjs capture /absolute/path/to/private/.env --approved-two-free-messages
```

Capture refuses to run when the evidence file already exists. Each request is
reserved in its ledger before sending and uses a fixed idempotency key. There are
no trigger retries. **Do not delete the ledger or run capture in a fresh checkout
to bypass this guard.** A later run needs fresh human budget/scope approval.
Idempotency is a safety measure here, not a validated duplicate-delivery promise.

The initial trigger returned HTTP 404 before any accepted run. The human then
reported an empty draft canvas, added the in-app step and activated it in
Development. A narrowly guarded `resume-rejected404` mode permits that one known
rejection to be resumed, preserves its ledger under `rejectedTriggers`, and reuses
the original idempotency key. It cannot resume an accepted or ambiguous request,
or run a second time. No automatic trigger retries occur.

All HTTP calls use test-prefixed keys and the fixed test feed. Client requests use
RS256 recipient-scoped, explicit feed grants and five-minute tokens. Tokens and
secret values exist in process memory only; no raw responses or vendor exception
details are printed or persisted. The HTML never gets credentials.

## Deliberate boundaries

- Two existing synthetic identities, no email addresses or phone numbers.
- One Student Question → Instructor; one Instructor Reply → Student Question
  Participant. Stable conversation/activity IDs only. No copied bodies or
  Enrollment records. This is not comprehensive Cadence eligibility testing.
- No recipient browser or Cadence session needed to create the items.
- REST feed checks, not WebSocket latency or stock UI behavior.
- Explicit mark-read test control; final read actions and interaction remain open.
- A later fresh-process fetch is not an aging test or indefinite-retention promise.
- Development in-app usage can count against allowance. No sandbox, quota stress
  test, paid spending, upgrade, real-recipient delivery or Production calls.
- No exact dashboard usage delta collected unless separately recorded with the
  human. Two delivered recipient/channel items imply two messages under documented
  metering; account billing remains a separate observation.

The test workflow and two synthetic feed items are intentionally left for
inspection. They have no schedule and this artifact sends nothing when opened.
Do not promote the workflow to Production. Cleanup is a separate explicit action,
not an automatic deletion of evidence.
