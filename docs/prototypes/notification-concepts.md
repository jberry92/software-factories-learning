# THROWAWAY: notification entry-point and inbox concepts

Question: what helps Students and Instructors notice lesson activity and return
to its original discussion without duplicating that discussion?

Asset for [Explore notification entry-point and inbox concepts](https://github.com/jberry92/software-factories-learning/issues/4),
within [Chart Cadence notifications](https://github.com/jberry92/software-factories-learning/issues/1).
No winner or production interaction is selected yet.

## Run

After `npm ci`, run **`npm run prototype:notifications`** from this prototype
worktree. This creates a local `data.db` only if missing, using the existing seed;
it never reseeds an existing database. No notification service or credentials.

Open <http://localhost:5184/courses/introduction-to-typescript/lessons/3?variant=A>.
Use the existing floating DevUI to select **Sarah Chen**, country **US**, for full
discussion access. **James Park** also has Enrollment in this course.

The bottom bar changes the _sample notification audience_, not authentication.
Use DevUI as well if you want the actual lesson permissions to match the preview.
The surrounding lesson is the real app with real local seeded data and forms.
The notification prototype itself does not post, persist, or send anything.

## Compare

All concepts live on the same existing lesson route:

| Variant      | Entry and structure                                                     | What it tests                                                | Cost / risk                                                                             |
| ------------ | ----------------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| `?variant=A` | Bell beside Cadence; compact chronological event popover                | Quick interruption and return to the lesson                  | History gets cramped; several events in one Question may feel noisy                     |
| `?variant=B` | Sidebar Notifications link; Question-grouped activity beside the lesson | Scanning conversations without abandoning the current lesson | Global sidebar + curriculum + panel compete for width; grouping hides individual events |
| `?variant=C` | Sidebar Notifications link; full-width inbox replaces lesson content    | Deliberate catch-up and a visible backlog                    | More navigation; substantial surface for a small first-release feature                  |

Use the bottom arrows or keyboard left/right to cycle; the URL is shareable.
Switching concept closes the previous surface but retains sample read state.
Sample controls cover mixed, all-unread, all-read, and empty scenarios.
The state inspector exposes every event's read state and the destination.

Captured examples: [A — compact bell](notification-concept-a.png),
[B — Question activity panel](notification-concept-b.png),
[C — full inbox](notification-concept-c.png).

### Reaction walkthrough

1. Instructor / Mixed: inspect new Questions and Student Replies. Open the list,
   confirm its unread count does not change, then follow a Reply into the lesson.
2. Student / All unread: compare an Instructor Reply with another Student's Reply.
   Neither sample notifies James about his own activity.
3. Follow “Open in lesson”: navigate to the existing seeded lesson and focus /
   highlight the original comment. There is no Reply composer in notifications.
4. A or C: try **Mark read (demo only)**, then the Unread filter. B intentionally
   offers no group-mark-read shortcut while lifecycle semantics are undecided.
5. All read + Unread: “You're all caught up”; All still holds history.
6. Empty: “No notifications yet.” Compare all three layouts.
7. Narrow the window: note existing sidebar width, B's width pressure and its
   stacked narrow-screen fallback. This is not a production responsive design.

## Deliberate boundaries

- Excerpts and comment IDs come from the existing seed; ages and read states are
  synthetic. A custom database may not have these comments: use a fresh worktree.
- Notification scenarios match the closed scenario decision. In-app grouping is
  exploratory and is not inferred from email's per-Question grouping.
- Opening the list never marks read. Clicking through also leaves demo state
  unchanged: the exact read action and its email-suppression effect are not
  decided by this prototype. Explicit demo actions only exercise visual states.
- No email countdown, preferences, delivery, live updates, retention limit,
  unread auto-detection, edits/deletions, or access-loss handling is implemented.
- Existing lesson loaders/actions/auth remain unchanged; deep-link anchors are
  throwaway additions to the existing discussion.
- Concept surfaces and switcher are development-only and require `variant=A|B|C`.
- Keep this branch as a primary-source artifact; no PR, merge, or production UI.

## Human feedback

Pending live comparison. Record reactions on the ticket, not as a claimed winner
here. The separate interaction-selection and lifecycle tickets own final rules.
