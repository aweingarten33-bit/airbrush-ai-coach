import { useEffect, useRef, useState, type ReactNode } from "react";

/** Written once per visit. After that the words are already there. */
let seen = false;

/**
 * The first words, written by a finger in powder. The heading underneath is real text: it is what
 * search engines and screen readers get, and what shows if the drawing can't start.
 */
export function PowderTitle({
  text,
  lines,
  children,
}: {
  text: string;
  lines: [string, string];
  children: ReactNode;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const fail = () => setDrawn(false);
    surface.addEventListener("powder-lost", fail);
    import("@/lib/powder")
      .then(({ startPowder }) => {
        if (gone) return;
        stop = startPowder({
          canvas: surface,
          still: seen || matchMedia("(prefers-reduced-motion: reduce)").matches,
          place: () => {
            const box = surface.getBoundingClientRect();
            const h = (heading.current as HTMLElement).getBoundingClientRect();
            return {
              lines: h.width < 700 ? lines : [text],
              left: h.left - box.left,
              top: h.top - box.top,
              width: h.width,
              height: h.height,
            };
          },
        });
        seen = true;
        setDrawn(true);
      })
      .catch(fail);
    return () => {
      gone = true;
      surface.removeEventListener("powder-lost", fail);
      stop?.();
    };
  }, [text, lines]);

  return (
    <div className="powder" data-drawn={drawn}>
      <canvas ref={canvas} aria-hidden className="powder-canvas" />
      <div className="mx-auto max-w-[82rem] px-5">
        <h1 ref={heading} className="powder-words">
          <span>{text}</span>
        </h1>
        {children}
      </div>
    </div>
  );
}
