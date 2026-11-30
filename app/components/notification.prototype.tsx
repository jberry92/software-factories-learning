// THROWAWAY: three notification concepts on existing lesson routes, ?variant=A|B|C.
// Seeded discussion excerpts/IDs, synthetic ages/read states; NOT delivery logic.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { Popover } from "radix-ui";
import { ArrowLeft, ArrowRight, Bell, Inbox, X } from "lucide-react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

const variants = ["A", "B", "C"] as const;
type Variant = (typeof variants)[number];
const names = {
  A: "Compact bell",
  B: "Question activity panel",
  C: "Full inbox",
};
type Activity = {
  id: number;
  question: number;
  lessonId: number;
  lesson: string;
  actor: string;
  kind: "Question" | "Reply";
  excerpt: string;
  age: string;
  read: boolean;
};

// Existing seed comments: notification fixtures do not add discussion content.
const instructorSamples: Activity[] = [
  {
    id: 3,
    question: 1,
    lessonId: 3,
    lesson: "Your First TypeScript Program",
    actor: "Emma Wilson",
    kind: "Reply",
    excerpt: "`npx` did it. Thank you!",
    age: "2 min ago",
    read: false,
  },
  {
    id: 7,
    question: 6,
    lessonId: 4,
    lesson: "Primitive Types",
    actor: "Emma Wilson",
    kind: "Reply",
    excerpt:
      "I think it only affects the null checks, but I'd like a second opinion too.",
    age: "1 hour ago",
    read: false,
  },
  {
    id: 6,
    question: 6,
    lessonId: 4,
    lesson: "Primitive Types",
    actor: "James Park",
    kind: "Question",
    excerpt: "Does strict mode change anything about how this example behaves?",
    age: "2 hours ago",
    read: false,
  },
  {
    id: 1,
    question: 1,
    lessonId: 3,
    lesson: "Your First TypeScript Program",
    actor: "Emma Wilson",
    kind: "Question",
    excerpt:
      "I'm getting `tsc: command not found` when I run the compile step.",
    age: "Yesterday",
    read: true,
  },
];
const studentSamples: Activity[] = [
  {
    id: 7,
    question: 6,
    lessonId: 4,
    lesson: "Primitive Types",
    actor: "Emma Wilson",
    kind: "Reply",
    excerpt:
      "I think it only affects the null checks, but I'd like a second opinion too.",
    age: "2 min ago",
    read: false,
  },
  {
    id: 9,
    question: 8,
    lessonId: 1,
    lesson: "What is TypeScript?",
    actor: "Sarah Chen · Instructor",
    kind: "Reply",
    excerpt:
      "If you've written JSDoc types you already understand the mental model — the syntax is just less noisy.",
    age: "Yesterday",
    read: true,
  },
];
const course = "Introduction to TypeScript";

type PanelProps = {
  items: Activity[];
  unreadOnly: boolean;
  setUnreadOnly: (value: boolean) => void;
  openActivity: (activity: Activity) => void;
  markRead: (id: number) => void;
  close: () => void;
};

function PanelHeader({ items, unreadOnly, setUnreadOnly, close }: PanelProps) {
  return (
    <div className="space-y-3 border-b p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Notifications</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={close}
          aria-label="Close notifications"
        >
          <X className="size-4" />
        </Button>
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={!unreadOnly ? "secondary" : "ghost"}
          aria-pressed={!unreadOnly}
          onClick={() => setUnreadOnly(false)}
        >
          All
        </Button>
        <Button
          size="sm"
          variant={unreadOnly ? "secondary" : "ghost"}
          aria-pressed={unreadOnly}
          onClick={() => setUnreadOnly(true)}
        >
          Unread ({items.filter((item) => !item.read).length})
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Opening this list does not mark activity read.
      </p>
    </div>
  );
}

function EmptyState({ hasHistory }: { hasHistory: boolean }) {
  return (
    <div className="p-8 text-center">
      <Inbox className="mx-auto mb-3 size-7 text-muted-foreground" />
      <h3 className="font-semibold">
        {hasHistory ? "You're all caught up" : "No notifications yet"}
      </h3>
      <p className="mt-2 text-sm text-muted-foreground">
        {hasHistory
          ? "Your earlier activity is still available under All."
          : "New lesson conversation activity will appear here."}
      </p>
    </div>
  );
}

function EventRow({
  item,
  openActivity,
  markRead,
}: Pick<PanelProps, "openActivity" | "markRead"> & { item: Activity }) {
  return (
    <div className={cn("border-b p-4", !item.read && "bg-primary/5")}>
      <button
        className="w-full text-left hover:underline focus-visible:outline-2 focus-visible:outline-primary"
        onClick={() => openActivity(item)}
      >
        <div className="flex items-start justify-between gap-3">
          <span className="text-sm font-semibold">
            {item.actor}{" "}
            {item.kind === "Question" ? "asked a Question" : "posted a Reply"}
          </span>
          <span className="shrink-0 text-xs">
            {item.read ? "Read" : "● Unread"}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {course} / {item.lesson}
        </p>
        <p className="mt-2 line-clamp-2 text-sm">{item.excerpt}</p>
        <p className="mt-2 text-xs text-muted-foreground">
          {item.age} · Open in lesson →
        </p>
      </button>
      {!item.read && (
        <button
          className="mt-2 text-xs underline"
          onClick={() => markRead(item.id)}
        >
          Mark read (demo only)
        </button>
      )}
    </div>
  );
}

function VariantA(props: PanelProps) {
  const visible = props.items.filter((item) => !props.unreadOnly || !item.read);
  return (
    <>
      <PanelHeader {...props} />
      <div className="max-h-[55vh] overflow-y-auto">
        {visible.map((item) => (
          <EventRow key={item.id} item={item} {...props} />
        ))}
        {!visible.length && <EmptyState hasHistory={props.items.length > 0} />}
      </div>
      <p className="p-3 text-xs text-muted-foreground">
        Compact event history. No conversation or Reply composer here.
      </p>
    </>
  );
}

function VariantB(props: PanelProps) {
  const visible = props.items.filter((item) => !props.unreadOnly || !item.read);
  const questions = [...new Set(visible.map((item) => item.question))];
  return (
    <aside
      aria-label="Question activity panel"
      className="sticky top-0 w-full shrink-0 self-start border-l bg-background lg:w-80"
    >
      <PanelHeader {...props} />
      <div className="max-h-[65vh] overflow-y-auto">
        {questions.map((question) => {
          const events = visible.filter((item) => item.question === question);
          const latest = events[0];
          const unread = events.filter((item) => !item.read).length;
          return (
            <section key={question} className="space-y-3 border-b p-4">
              <p className="text-xs text-muted-foreground">{course}</p>
              <h3 className="font-semibold">{latest.lesson}</h3>
              <p className="text-xs">
                {unread} unread · {events.length}{" "}
                {props.unreadOnly ? "unread" : "total"} events for this Question
              </p>
              <button
                onClick={() => props.openActivity(latest)}
                className="w-full rounded-md border p-3 text-left hover:bg-muted"
              >
                <p className="text-sm font-medium">
                  {latest.actor} · {latest.kind}
                </p>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {latest.excerpt}
                </p>
                <p className="mt-2 text-xs">
                  Latest activity · Open in lesson →
                </p>
              </button>
            </section>
          );
        })}
        {!questions.length && (
          <EmptyState hasHistory={props.items.length > 0} />
        )}
      </div>
      <p className="p-4 text-xs text-muted-foreground">
        One card per Question, not a second discussion. Grouping is an option,
        not a settled rule.
      </p>
    </aside>
  );
}

function VariantC(props: PanelProps) {
  const visible = props.items.filter((item) => !props.unreadOnly || !item.read);
  return (
    <section
      className="mx-auto max-w-5xl p-6 pb-52 lg:p-10"
      aria-label="Full notification inbox"
    >
      <Button variant="ghost" onClick={props.close}>
        <ArrowLeft className="size-4" /> Back to lesson
      </Button>
      <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        Across your courses
      </p>
      <h1 className="mt-2 text-3xl font-bold">Your lesson activity</h1>
      <p className="mt-2 text-muted-foreground">
        A place to catch up, then return to the original discussion.
      </p>
      <div className="mt-6 rounded-lg border">
        <PanelHeader {...props} />
        <div className="hidden grid-cols-[1fr_2fr_1fr] gap-4 border-b bg-muted px-4 py-2 text-xs font-semibold md:grid">
          <span>Course</span>
          <span>Activity &amp; lesson</span>
          <span>Time / state</span>
        </div>
        {visible.map((item) => (
          <div
            key={item.id}
            className={cn(
              "grid gap-4 border-b p-4 md:grid-cols-[1fr_2fr_1fr]",
              !item.read && "bg-primary/5"
            )}
          >
            <p className="text-sm text-muted-foreground">{course}</p>
            <button
              className="text-left hover:underline"
              onClick={() => props.openActivity(item)}
            >
              <p className="text-sm font-semibold">
                {item.actor} · {item.kind}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {item.lesson}
              </p>
              <p className="mt-2 line-clamp-2 text-sm">{item.excerpt}</p>
              <p className="mt-2 text-xs">Open in lesson →</p>
            </button>
            <div className="space-y-2 text-xs">
              <p>{item.age}</p>
              <p>{item.read ? "Read" : "● Unread"}</p>
              {!item.read && (
                <button
                  className="underline"
                  onClick={() => props.markRead(item.id)}
                >
                  Mark read (demo only)
                </button>
              )}
            </div>
          </div>
        ))}
        {!visible.length && <EmptyState hasHistory={props.items.length > 0} />}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        The sample covers one course. This concept reserves space for a
        cross-course backlog; no retention policy is implied.
      </p>
    </section>
  );
}

export function NotificationPrototype({
  sidebar,
  children,
}: {
  sidebar: (entry?: ReactNode, compact?: boolean) => ReactNode;
  children: ReactNode;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const key = searchParams.get("variant");
  const variant: Variant = key === "B" || key === "C" ? key : "A";
  const active =
    import.meta.env.DEV &&
    variants.includes(key as Variant) &&
    /^\/courses\/[^/]+\/lessons\/\d+$/.test(location.pathname);
  const [open, setOpen] = useState(false);
  const [audience, setAudience] = useState("instructor");
  const [items, setItems] = useState(instructorSamples);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [scenario, setScenario] = useState("mixed");
  const mainRef = useRef<HTMLElement>(null);
  const unread = items.filter((item) => !item.read).length;

  useEffect(() => {
    if (active && open && variant === "C")
      mainRef.current?.scrollTo({ top: 0 });
  }, [active, open, variant]);

  function cycle(direction: number) {
    const next =
      variants[
        (variants.indexOf(variant) + direction + variants.length) %
          variants.length
      ];
    const params = new URLSearchParams(searchParams);
    params.set("variant", next);
    setSearchParams(params, { replace: true, preventScrollReset: true });
    setOpen(false);
  }

  useEffect(() => {
    if (!active) return;
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      if (
        event.target instanceof Element &&
        event.target.closest("input,textarea,select,[contenteditable]")
      )
        return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        cycle(event.key === "ArrowLeft" ? -1 : 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!active || open || !location.hash.startsWith("#comment-")) return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(location.hash.slice(1));
      target?.scrollIntoView({ block: "center" });
      target?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [active, open, location.key, location.hash]);

  function reset(nextAudience: string, nextScenario: string) {
    const samples =
      nextAudience === "instructor" ? instructorSamples : studentSamples;
    setAudience(nextAudience);
    setScenario(nextScenario);
    setItems(
      nextScenario === "empty"
        ? []
        : samples.map((item) => ({
            ...item,
            read:
              nextScenario === "read"
                ? true
                : nextScenario === "unread"
                  ? false
                  : item.read,
          }))
    );
    setUnreadOnly(false);
  }

  function openActivity(item: Activity) {
    setOpen(false);
    // Deliberately do NOT mark read: exact read actions belong to the lifecycle ticket.
    navigate(
      {
        pathname: `/courses/introduction-to-typescript/lessons/${item.lessonId}`,
        search: `?${searchParams}`,
        hash: `#comment-${item.id}`,
      },
      { preventScrollReset: true }
    );
  }

  const panelProps: PanelProps = {
    items,
    unreadOnly,
    setUnreadOnly,
    openActivity,
    markRead: (id) =>
      setItems(
        items.map((item) => (item.id === id ? { ...item, read: true } : item))
      ),
    close: () => setOpen(false),
  };
  const count = (
    <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
      {unread}
    </span>
  );
  const navEntry = (
    <button
      onClick={() => setOpen(!open)}
      aria-expanded={open}
      className={cn(
        "mb-2 flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium",
        open ? "bg-sidebar-accent" : "hover:bg-sidebar-accent"
      )}
    >
      <Inbox className="size-4" />
      <span>Notifications</span>
      {count}
    </button>
  );
  const bellEntry = (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          className="relative rounded-md p-2 hover:bg-sidebar-accent"
          aria-label={`Notifications, ${unread} unread`}
        >
          <Bell className="size-5" />
          {unread > 0 && (
            <span className="absolute -right-1 -top-1">{count}</span>
          )}
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="right"
          align="start"
          sideOffset={12}
          collisionPadding={12}
          className="z-40 w-[min(24rem,calc(100vw-1.5rem))] rounded-lg border bg-popover text-popover-foreground shadow-xl"
        >
          <VariantA {...panelProps} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      {sidebar(
        active ? (variant === "A" ? bellEntry : navEntry) : undefined,
        active && variant === "A"
      )}
      <main ref={mainRef} className="min-w-0 flex-1 overflow-y-auto">
        {active && (
          <div className="border-b bg-amber-100 px-4 py-2 text-xs text-amber-950">
            THROWAWAY · {names[variant]} · Sample notification audience:{" "}
            {audience === "instructor"
              ? "Sarah Chen (Instructor)"
              : "James Park (Student)"}
            . This does not change your signed-in account.
          </div>
        )}
        {active && variant === "C" && open ? (
          <VariantC {...panelProps} />
        ) : (
          <div
            className={cn(
              active &&
                variant === "B" &&
                open &&
                "flex flex-col-reverse lg:flex-row"
            )}
          >
            <div className="min-w-0 flex-1">{children}</div>
            {active && variant === "B" && open && <VariantB {...panelProps} />}
          </div>
        )}
        {active && <div className="h-40" />}
      </main>
      {active && (
        <div className="fixed bottom-4 left-1/2 z-50 w-[min(42rem,calc(100vw-2rem))] -translate-x-1/2 rounded-xl bg-slate-950 p-3 text-white shadow-2xl">
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => cycle(-1)}
              aria-label="Previous concept"
              className="rounded p-2 hover:bg-slate-700"
            >
              <ArrowLeft className="size-4" />
            </button>
            <div className="text-center text-sm font-semibold">
              Prototype {variant} — {names[variant]}
            </div>
            <button
              onClick={() => cycle(1)}
              aria-label="Next concept"
              className="rounded p-2 hover:bg-slate-700"
            >
              <ArrowRight className="size-4" />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
            <label>
              Audience{" "}
              <select
                className="ml-1 rounded bg-slate-800 p-1"
                value={audience}
                onChange={(event) => reset(event.target.value, scenario)}
              >
                <option value="instructor">Instructor</option>
                <option value="student">Student</option>
              </select>
            </label>
            <label>
              Samples{" "}
              <select
                className="ml-1 rounded bg-slate-800 p-1"
                value={scenario}
                onChange={(event) => reset(audience, event.target.value)}
              >
                <option value="mixed">Mixed</option>
                <option value="unread">All unread</option>
                <option value="read">All read</option>
                <option value="empty">Empty</option>
              </select>
            </label>
            <button
              className="rounded bg-slate-800 p-1"
              onClick={() => reset(audience, scenario)}
            >
              Reset samples
            </button>
          </div>
          <details className="mt-2 text-xs">
            <summary className="cursor-pointer">
              {unread}/{items.length} unread ·{" "}
              {open ? "List open" : "List closed"} ·{" "}
              {unreadOnly ? "Unread filter" : "All filter"} · Inspect demo state
            </summary>
            <pre className="mt-2 max-h-36 overflow-auto whitespace-pre-wrap">
              {JSON.stringify(
                {
                  variant,
                  audience,
                  scenario,
                  open,
                  unreadOnly,
                  events: items.map(({ id, question, read }) => ({
                    commentId: id,
                    questionId: question,
                    read,
                  })),
                  target: location.pathname + location.hash,
                  readPolicy:
                    "undecided; click-through does not mark read in this demo",
                  persistence: "memory only; reload resets samples",
                },
                null,
                2
              )}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}
