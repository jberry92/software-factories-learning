# Lesson email concepts — throwaway

Question: what should the first lesson-conversation email look and sound like?

Context: [Explore lesson email notification concepts](https://github.com/jberry92/software-factories-learning/issues/11), part of [Chart Cadence notifications](https://github.com/jberry92/software-factories-learning/issues/1).

## Run

```sh
npm ci
npm run prototype:email
```

Open http://127.0.0.1:5181/prototype/lesson-email?variant=A

Use the bottom arrows (or keyboard left/right) to change `variant=A|B|C`.
The scenario select sets `scenario=question|reply|participant|grouped`.
The narrow-preview button constrains the email to at most 360px.
No account, database seed, email service, or credentials are needed.

These browser sketches use fictional people and course content. They do not send
email, mark notifications read, persist preferences, or implement conversation
targeting. The lesson link and no-login unsubscribe are explicitly local demos.
This route and its switcher are development-only.

## Contrasts

- **A — Private nudge:** short product-branded action; no names, titles, counts, or
  quoted discussion in the visible email. Least inbox disclosure, least context.
- **B — Excerpt letter:** human-sounding, event-specific heading, participant
  names, course/lesson context, and one short excerpt (proposed maximum 160
  plain-text characters). Richest context; truncation cannot make arbitrary
  discussion safe to disclose. This is a candidate to react to, not an approved
  privacy policy. A real renderer would escape text and omit attachments.
- **C — Activity brief:** count-first hierarchy and individual activity rows;
  course/lesson titles but no names or discussion excerpts. More scannable for
  grouped activity, potentially overbuilt for one Reply.

All use an illustrative Cadence-owned sender, a descriptive lesson link,
explicit preference scope, and an unsubscribe affordance. The inbox preview is
shown separately so its disclosure is part of the design discussion. No
personal email addresses or discussion text appear in a subject line.

## Policy is not a design variable here

The resolved send policy is a fixed five-minute window per Question and
recipient, including only new unread activity. The grouped fixture omits a
Question that was already read and includes two unread Replies. It is **not** a
cross-Question digest, daily roundup, or catch-up email on opt-in.

The sample of an Instructor Reply also represents delivery to an eligible
Student participant who did not author the Question: not every Reply is “an
answer to your Question.” The separate Student Reply fixture avoids implying
that every Reply comes from an Instructor.

Email opt-in is account-wide and off by default; the sample recipient has
already enabled it. Unsubscribe means all lesson-conversation emails across
courses and roles, not in-app notifications. It cancels pending sends.

## What feedback should settle

- Which information hierarchy and tone are worth carrying forward?
- Which level of inbox disclosure is acceptable for a candidate design?
- Does the single-event and grouped treatment remain clear on a narrow screen?
- Are the lesson action and email-only unsubscribe scope understandable?

This ticket captures reactions, not final production copy. Final subject/sender,
Question/Reply template sharing, inbound-mail behavior, exact content limits,
and privacy rules belong to
[Select the lesson email interaction and content](https://github.com/jberry92/software-factories-learning/issues/13).
Lifecycle/access-change behavior belongs to its existing decision ticket.

## Accessibility and email-client caveat

The sketches demonstrate a single-column hierarchy, text labels, large action
targets, and links that do not depend on color alone. A real implementation
needs equivalent plain text, semantic email markup, client/dark-mode/zoom and
screen-reader checks. This React/Tailwind page is not compatible email HTML or
evidence that an email client will render the concept correctly.

## Verdict

The human selected **A — Private nudge**: “A is the best yes.”
The canonical resolution lives on
[Explore lesson email notification concepts](https://github.com/jberry92/software-factories-learning/issues/11).
The complete set of contrasting concepts remains here as the primary-source
prototype; none is production code or a production-ready email template.
