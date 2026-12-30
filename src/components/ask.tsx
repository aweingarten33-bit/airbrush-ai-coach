import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { lazy, Suspense, useEffect, useSyncExternalStore } from "react";

// The chat is a big piece of code, so it is fetched after the page is up instead of holding the page back.
const loadChat = () => import("@/components/ask-chat");
const AskChat = lazy(() => loadChat().then((m) => ({ default: m.AskChat })));

export type AskMode = "ask" | "powder";
let open: AskMode | null = null;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
function setOpen(next: AskMode | null) {
  open = next;
  listeners.forEach((l) => l());
}

/** Opens the box over any page. "powder" asks for the name on the container. */
export const openAsk = (mode: AskMode = "ask") => setOpen(mode);

/** The chat as a frosted sheet over whatever page the visitor is on. */
export function AskSheet() {
  const mode = useSyncExternalStore(
    subscribe,
    () => open,
    () => null,
  );
  useEffect(() => {
    const t = window.setTimeout(() => void loadChat().catch(() => undefined), 4000);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <Dialog.Root open={mode !== null} onOpenChange={(o) => setOpen(o ? "ask" : null)}>
      <Dialog.Portal>
        <Dialog.Overlay className="menu-veil fixed inset-0 z-50" />
        <Dialog.Content aria-describedby={undefined} className="ask-sheet">
          <Dialog.Title className="kicker text-muted-foreground">
            {mode === "powder" ? "Look up your powder" : "Search or ask"}
          </Dialog.Title>
          <Dialog.Close aria-label="Close" className="masthead-icon-btn absolute right-3 top-3">
            <X className="h-5 w-5" />
          </Dialog.Close>
          <div className="mt-4">
            <Suspense fallback={<p className="text-muted-foreground">Opening…</p>}>
              <AskChat mode={mode ?? "ask"} onNavigate={() => setOpen(null)} />
            </Suspense>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
