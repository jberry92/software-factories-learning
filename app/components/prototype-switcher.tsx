// THROWAWAY: shared controls for design discussion, never production UI.
import { useEffect } from "react";
import { useSearchParams } from "react-router";

export function PrototypeSwitcher({
  variants,
  current,
}: {
  variants: { key: string; name: string }[];
  current: string;
}) {
  const [params, setParams] = useSearchParams();
  const index = variants.findIndex((variant) => variant.key === current);

  useEffect(() => {
    if (!import.meta.env.DEV) return;
    function keydown(event: KeyboardEvent) {
      if (
        event.target instanceof Element &&
        event.target.closest("input, textarea, select, [contenteditable]")
      )
        return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const direction = event.key === "ArrowLeft" ? -1 : 1;
      const next =
        variants[(index + direction + variants.length) % variants.length];
      setParams(
        (previous) => {
          const updated = new URLSearchParams(previous);
          updated.set("variant", next.key);
          return updated;
        },
        { replace: true, preventScrollReset: true }
      );
    }
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [index, setParams, variants]);

  if (!import.meta.env.DEV) return null;

  function cycle(direction: number) {
    const next = new URLSearchParams(params);
    next.set(
      "variant",
      variants[(index + direction + variants.length) % variants.length].key
    );
    setParams(next, { replace: true, preventScrollReset: true });
  }

  return (
    <nav
      aria-label="Prototype variants"
      className="fixed bottom-4 left-1/2 z-50 flex w-[min(95vw,390px)] -translate-x-1/2 items-center justify-between gap-2 rounded-full bg-slate-950 p-2 text-sm text-white shadow-xl"
    >
      <button
        aria-label="Previous concept"
        className="size-11 rounded-full hover:bg-slate-700"
        onClick={() => cycle(-1)}
      >
        ←
      </button>
      <span aria-live="polite">
        {current} · {variants[index].name}
      </span>
      <button
        aria-label="Next concept"
        className="size-11 rounded-full hover:bg-slate-700"
        onClick={() => cycle(1)}
      >
        →
      </button>
    </nav>
  );
}
