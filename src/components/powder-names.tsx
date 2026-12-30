import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";

import baby from "@/assets/containers/baby.webp";
import barber from "@/assets/containers/barber.webp";
import body from "@/assets/containers/body.webp";
import foot from "@/assets/containers/foot.webp";
import mens from "@/assets/containers/mens.webp";
import { openAsk } from "@/components/ask";
import { POWDERS, type Powder } from "@/content/powders";

/** Made-up containers: no real packaging, logo or label is ever shown beside a name. */
export const POWDER_PICTURES: Record<Powder["kind"], { src: string; kind: string }> = {
  baby: { src: baby, kind: "baby powder" },
  body: { src: body, kind: "body powder" },
  foot: { src: foot, kind: "foot powder" },
  mens: { src: mens, kind: "men's talc" },
  barber: { src: barber, kind: "barbershop talc" },
};
const KINDS = Object.keys(POWDER_PICTURES) as Powder["kind"][];

const SHOWN = [
  "johnsons-baby-powder",
  "gold-bond",
  "shower-to-shower",
  "dr-scholls-foot-powder",
  "old-spice-talc",
  "clubman-talc",
  "cashmere-bouquet",
  "avon-powder",
];

/** The names people remember, large. Each opens what the records show about that powder. */
export function PowderNames() {
  const powders = POWDERS.filter((p) => SHOWN.includes(p.slug)).sort(
    (a, b) => SHOWN.indexOf(a.slug) - SHOWN.indexOf(b.slug),
  );
  const [active, setActive] = useState(powders[0]);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!list.current || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)?.target.getAttribute("data-slug");
        const powder = POWDERS.find((p) => p.slug === hit);
        if (powder) setActive(powder);
      },
      { rootMargin: "-56% 0px -36% 0px" },
    );
    list.current.querySelectorAll("[data-slug]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const canvas = useRef<HTMLCanvasElement>(null);
  const dust = useRef<{ show: (next: number) => void; stop: () => void } | null>(null);
  const [dusty, setDusty] = useState(false);
  const kind = KINDS.indexOf(active?.kind ?? "baby");
  const first = useRef(kind);

  useEffect(() => {
    const surface = canvas.current;
    if (!surface || typeof IntersectionObserver === "undefined") return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false;
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        import("@/lib/dissolve")
          .then(({ startDissolve }) =>
            startDissolve(
              surface,
              KINDS.map((k) => POWDER_PICTURES[k].src),
              first.current,
            ),
          )
          .then((made) => {
            if (gone) return made.stop();
            dust.current = made;
            made.show(first.current);
            setDusty(true);
          })
          .catch(() => undefined);
      },
      { rootMargin: "600px" },
    );
    near.observe(surface);
    const lost = () => setDusty(false);
    surface.addEventListener("webglcontextlost", lost);
    return () => {
      gone = true;
      near.disconnect();
      surface.removeEventListener("webglcontextlost", lost);
      dust.current?.stop();
      dust.current = null;
    };
  }, []);
  useEffect(() => {
    first.current = kind;
    dust.current?.show(kind);
  }, [kind]);

  return (
    <section className="mx-auto max-w-[82rem] px-5 py-20 md:py-32">
      <h2 className="max-w-4xl text-4xl md:text-6xl">Did you use one of these?</h2>
      <p className="mt-4 max-w-2xl text-xl leading-snug">
        Think of the nursery, the bathroom shelf, the locker room, the barbershop. All of these have
        come up in talc cases. That doesn't mean yours had asbestos in it.
      </p>
      <div className="names mt-10 md:mt-14">
        <ul ref={list} className="names-list">
          {powders.map((p) => (
            <li key={p.slug} data-slug={p.slug}>
              <Link
                to="/powders/$slug"
                params={{ slug: p.slug }}
                className="name"
                data-active={active === p}
                onMouseEnter={() => setActive(p)}
                onFocus={() => setActive(p)}
              >
                <span style={{ viewTransitionName: `powder-${p.slug}` }}>{p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
        <figure className="names-picture" aria-hidden>
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-paper">
            {KINDS.map((k) => (
              <img
                key={k}
                src={POWDER_PICTURES[k].src}
                alt=""
                width={800}
                height={800}
                loading="lazy"
                className="stack-img"
                data-active={active?.kind === k}
              />
            ))}
            <canvas
              ref={canvas}
              className="absolute inset-0 h-full w-full"
              style={{ opacity: dusty ? 1 : 0 }}
            />
          </div>
          <figcaption className="mt-3 text-muted-foreground">
            Made-up picture, not the real product
          </figcaption>
        </figure>
      </div>
      <p className="mt-10 text-lg">
        <button
          type="button"
          onClick={() => openAsk("powder")}
          className="min-h-11 font-semibold underline underline-offset-4"
        >
          Mine isn't here. Look it up.
        </button>
      </p>
    </section>
  );
}
