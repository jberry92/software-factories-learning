// THROWAWAY: three email concepts at /prototype/lesson-email?variant=A|B|C.
// Email is an external surface, so a standalone mail-client preview is intentional.
// Fictional fixtures only. Not deliverable HTML, real links, or a sending system.
import { useState, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { PrototypeSwitcher } from "~/components/prototype-switcher";

const variants = [
  { key: "A", name: "Private nudge" },
  { key: "B", name: "Excerpt letter" },
  { key: "C", name: "Activity brief" },
];

const scenarios = {
  question: {
    label: "Student Question → Instructor",
    recipient: "Morgan (Instructor)",
    headline: "A new Question in your lesson",
    subject: "Cadence · A new lesson Question",
    description: "Alex posted a Question in “Making a state change”.",
    excerpt:
      "When would you keep this state in the component rather than move it into a shared store?",
    events: ["Alex · Question"],
    omitted: "None",
  },
  reply: {
    label: "Instructor Reply → Student",
    recipient: "Alex (Student, Question author)",
    headline: "Your Instructor replied",
    subject: "Cadence · Your Instructor replied",
    description: "Morgan, your Instructor, replied in “Making a state change”.",
    excerpt:
      "Keep it local until another part of the app needs to share it. Start with the smallest useful scope.",
    events: ["Morgan · Instructor Reply"],
    omitted: "None",
  },
  participant: {
    label: "Student Reply → another participant",
    recipient: "Sam (Student, earlier Question Participant)",
    headline: "A new Reply in a conversation you joined",
    subject: "Cadence · A new lesson Reply",
    description: "Alex replied in a lesson conversation you joined.",
    excerpt:
      "That helped. I moved the selection state back into the component and the example is much simpler.",
    events: ["Alex · Student Reply"],
    omitted: "None",
  },
  grouped: {
    label: "Grouped unread activity → Instructor",
    recipient: "Morgan (Instructor)",
    headline: "2 new Replies in one lesson conversation",
    subject: "Cadence · 2 new lesson Replies",
    description: "Alex and Sam replied in “Making a state change”.",
    excerpt:
      "I tried the smaller scope. How would you handle the selection when switching between tabs?",
    events: ["Alex · Reply · minute 2", "Sam · Reply · minute 4"],
    omitted:
      "Alex's Question at minute 0 was read before the deadline. Not included in this email.",
  },
};

type ScenarioKey = keyof typeof scenarios;
type Sample = (typeof scenarios)[ScenarioKey];
type EmailProps = { sample: Sample; openLesson: () => void };

function LessonLink({ openLesson }: Pick<EmailProps, "openLesson">) {
  return (
    <a
      href="#lesson-conversation-preview"
      onClick={openLesson}
      className="inline-flex min-h-11 items-center rounded-md bg-slate-950 px-5 py-3 text-base font-semibold text-white underline underline-offset-4"
    >
      Open lesson conversation
    </a>
  );
}

function VariantA({ sample, openLesson }: EmailProps) {
  return (
    <div className="space-y-6 p-6 sm:p-10">
      <p className="text-sm font-bold tracking-widest">CADENCE</p>
      <h2 className="text-2xl font-semibold leading-tight">
        There’s new activity in a lesson conversation.
      </h2>
      <p>Open Cadence to read it and continue the conversation.</p>
      <LessonLink openLesson={openLesson} />
      <p className="text-sm text-slate-600">
        Discussion details stay in Cadence, not in this email.
      </p>
      <span className="sr-only">
        {sample.events.length} unread activities in this example.
      </span>
    </div>
  );
}

function VariantB({ sample, openLesson }: EmailProps) {
  return (
    <div className="space-y-6 p-6 font-serif text-lg leading-relaxed sm:p-10">
      <p className="font-sans text-sm text-slate-600">
        Cadence / Lesson conversations
      </p>
      <h2 className="text-3xl leading-tight">{sample.headline}</h2>
      <p>{sample.description}</p>
      <blockquote className="border-l-4 border-slate-300 pl-4">
        “{sample.excerpt}”
      </blockquote>
      {sample.events.length > 1 && (
        <p className="text-base">
          Preview of the latest unread Reply. There are {sample.events.length}{" "}
          new Replies to read in this conversation.
        </p>
      )}
      <p className="text-base">Stateful interfaces · Making a state change</p>
      <p className="font-sans">
        <LessonLink openLesson={openLesson} />
      </p>
      <p className="text-base">
        Continue in the lesson so everyone in the conversation can follow along.
      </p>
    </div>
  );
}

function VariantC({ sample, openLesson }: EmailProps) {
  return (
    <div>
      <div className="bg-slate-950 p-6 text-white sm:p-10">
        <p className="text-sm uppercase tracking-widest">
          Cadence · Activity brief
        </p>
        <h2 className="mt-4 text-3xl font-semibold">
          {sample.events.length} unread{" "}
          {sample.events.length === 1 ? "update" : "updates"}
        </h2>
        <p className="mt-2">One lesson conversation</p>
      </div>
      <div className="space-y-6 p-6 sm:p-10">
        <div>
          <h3 className="font-semibold">Making a state change</h3>
          <p className="mt-1 text-sm text-slate-600">Stateful interfaces</p>
        </div>
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {sample.events.map((event, index) => (
            <li key={event} className="flex items-center gap-4 py-4">
              <span className="text-2xl font-light text-slate-500">
                {index + 1}
              </span>
              <span>
                {event.includes("Question") ? "New Question" : "New Reply"}
                <span className="block text-sm text-slate-600">
                  Unread at the email deadline
                </span>
              </span>
            </li>
          ))}
        </ul>
        <LessonLink openLesson={openLesson} />
        <p className="text-sm text-slate-600">
          Only new unread activity from this conversation is included. No
          discussion excerpts.
        </p>
      </div>
    </div>
  );
}

export default function LessonEmailPrototype() {
  const [params, setParams] = useSearchParams();
  const [mobile, setMobile] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [emailEnabled, setEmailEnabled] = useState(true);
  const variant =
    variants.find((item) => item.key === params.get("variant"))?.key ?? "A";
  const scenarioKey: ScenarioKey = Object.hasOwn(
    scenarios,
    params.get("scenario") ?? ""
  )
    ? (params.get("scenario") as ScenarioKey)
    : "reply";
  const sample = scenarios[scenarioKey];
  const subject =
    variant === "A"
      ? "Cadence · New lesson activity"
      : variant === "B"
        ? sample.subject
        : `Cadence · ${sample.events.length} unread lesson ${sample.events.length === 1 ? "update" : "updates"}`;
  const preheader =
    variant === "A"
      ? "Open your lesson conversation in Cadence."
      : variant === "B"
        ? sample.description
        : "New activity in Making a state change. Open the conversation.";
  const privacy =
    variant === "A"
      ? "No names, course/lesson titles, or discussion text in the message."
      : variant === "B"
        ? "Names, course/lesson titles, and one plain-text excerpt (candidate cap: 160 characters). A short quote is NOT a privacy guarantee."
        : "Course/lesson titles and event types/counts, but no names or discussion text.";
  const openLesson = () =>
    setFeedback(
      "Demo destination: the existing lesson, focused on this Question. No read state changes are simulated."
    );

  function chooseScenario(value: string) {
    const next = new URLSearchParams(params);
    next.set("scenario", value);
    setParams(next, { replace: true, preventScrollReset: true });
    setFeedback("");
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 pb-32 text-slate-950 [color-scheme:light]">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-800">
            Throwaway prototype · fictional data · no email sent
          </p>
          <h1 className="text-3xl font-semibold">
            What should a lesson email feel like?
          </h1>
          <p className="max-w-3xl text-slate-700">
            Compare privacy, context, and density. These are browser sketches,
            not tested email templates. The later content decision owns final
            copy and sender details.
          </p>
          <div className="flex flex-wrap items-end gap-4">
            <label className="grid gap-1 text-sm font-medium">
              Scenario
              <select
                className="min-h-11 max-w-full rounded border border-slate-400 bg-white p-2"
                value={scenarioKey}
                onChange={(event) => chooseScenario(event.target.value)}
              >
                {Object.entries(scenarios).map(([key, item]) => (
                  <option key={key} value={key}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <button
              aria-pressed={mobile}
              className="min-h-11 rounded border border-slate-400 bg-white px-4 text-sm"
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? "Show wide preview" : "Show narrow preview (360px)"}
            </button>
          </div>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <section
            aria-label="Email client preview"
            className={`w-full min-w-0 overflow-hidden rounded-xl border border-slate-300 bg-white shadow-sm ${mobile ? "max-w-[360px]" : ""}`}
          >
            <div className="space-y-2 border-b border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="font-semibold">{subject}</p>
              <p className="break-words">
                <span className="text-slate-500">From:</span> Cadence
                &lt;notifications@cadence.example&gt;
              </p>
              <p>
                <span className="text-slate-500">To:</span> {sample.recipient}
              </p>
              <p className="text-slate-600">
                <span className="text-slate-500">Inbox preview:</span>{" "}
                {preheader}
              </p>
            </div>
            {variant === "A" && (
              <VariantA sample={sample} openLesson={openLesson} />
            )}
            {variant === "B" && (
              <VariantB sample={sample} openLesson={openLesson} />
            )}
            {variant === "C" && (
              <VariantC sample={sample} openLesson={openLesson} />
            )}
            <footer className="space-y-3 border-t border-slate-200 p-6 text-sm leading-relaxed text-slate-600">
              <p>
                You enabled lesson-conversation emails. Turning them off won’t
                affect in-app notifications.
              </p>
              <button
                className="min-h-11 text-left underline underline-offset-4"
                onClick={() => {
                  setEmailEnabled(false);
                  setFeedback(
                    "Demo: all lesson-conversation emails are now off, across all courses and both roles. No login. Pending emails canceled; in-app notifications unchanged."
                  );
                }}
              >
                Unsubscribe from all lesson-conversation emails
              </button>
              <p>
                To reply, open the lesson in Cadence. Replies to this email
                don’t join the conversation.
              </p>
            </footer>
          </section>

          <aside
            aria-label="Concept notes and fixture state"
            className="space-y-5 text-sm leading-relaxed"
          >
            <div className="rounded-lg border border-slate-300 bg-white p-4">
              <h2 className="font-semibold">
                {variant} ·{" "}
                {variants.find((item) => item.key === variant)?.name}
              </h2>
              <p className="mt-2">{privacy}</p>
              <p className="mt-3 text-slate-600">
                Sender address is illustrative. No Instructor impersonation or
                personal Reply-To. Handling inbound mail is still a later
                decision.
              </p>
            </div>
            <div className="rounded-lg border border-slate-300 bg-white p-4">
              <h2 className="font-semibold">Policy held constant</h2>
              <p className="mt-2">
                Recipient opted in. One Question, one recipient, fixed
                five-minute window. Only new unread activity is included. No
                daily digest, catch-up backlog, or repeat reminder.
              </p>
              <p className="mt-2">{sample.omitted}</p>
            </div>
            <details
              open
              className="rounded-lg border border-slate-300 bg-white p-4"
            >
              <summary className="cursor-pointer font-semibold">
                Current fixture state
              </summary>
              <pre className="mt-3 whitespace-pre-wrap break-words text-xs">
                {JSON.stringify(
                  {
                    variant,
                    scenario: scenarioKey,
                    question: "fixture-question-1",
                    recipient: sample.recipient,
                    includedUnreadEvents: sample.events,
                    deadline: "minute 5",
                    emailPreference: emailEnabled
                      ? "enabled"
                      : "disabled (simulation)",
                    message: "snapshot of an email at its send deadline",
                    previewWidth: mobile ? "up to 360px" : "fluid",
                  },
                  null,
                  2
                )}
              </pre>
            </details>
            <p>
              Accessibility direction: single column, readable text, descriptive
              44px-minimum action, no image-only information, visible links, and
              a plain-text equivalent. Real client, dark-mode, and screen-reader
              testing are future implementation work.
            </p>
          </aside>
        </div>
        <section
          id="lesson-conversation-preview"
          aria-live="polite"
          className="mt-6 scroll-mt-6 rounded-lg border border-dashed border-slate-400 bg-white p-5"
        >
          <h2 className="font-semibold">
            Simulated link destination / unsubscribe confirmation
          </h2>
          <p className="mt-2 text-sm">
            {feedback ||
              "Try the lesson link or unsubscribe. Both are local demonstrations; neither contacts a service or changes an account."}
          </p>
          {!emailEnabled && (
            <button
              className="mt-3 min-h-11 underline"
              onClick={() => {
                setEmailEnabled(true);
                setFeedback(
                  "Demo reset only. Production re-enabling applies to future activity, not a catch-up backlog."
                );
              }}
            >
              Reset demo preference
            </button>
          )}
        </section>
      </div>
      <PrototypeSwitcher variants={variants} current={variant} />
    </main>
  );
}
