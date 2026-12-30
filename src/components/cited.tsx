import * as Popover from "@radix-ui/react-popover";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useMemo } from "react";
import ReactMarkdown from "react-markdown";

import { useRecord } from "@/lib/use-record";
import { numberCites, type Cite, type Trial } from "@/lib/cite";

function CiteTarget({ cite, onNavigate }: { cite: Cite; onNavigate?: (() => void) | undefined }) {
  const nav = onNavigate ? { onClick: onNavigate } : {};
  const cls =
    "mt-3 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4";
  if (cite.kind === "page")
    return (
      <Link to={cite.path} {...(cite.hash ? { hash: cite.hash } : {})} {...nav} className={cls}>
        Read it on its page <ArrowRight className="h-4 w-4" />
      </Link>
    );
  return (
    <a href={cite.url} target="_blank" rel="noopener noreferrer" className={cls}>
      Open on ClinicalTrials.gov <ArrowUpRight className="h-4 w-4" />
    </a>
  );
}

function Chip({
  n,
  cite,
  onNavigate,
}: {
  n: number;
  cite: Cite;
  onNavigate?: (() => void) | undefined;
}) {
  return (
    <Popover.Root>
      <Popover.Trigger className="cite" aria-label={`Source ${n}: ${cite.title}, ${cite.section}`}>
        {n}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content sideOffset={8} collisionPadding={16} className="cite-card">
          <p className="font-semibold leading-snug">{cite.title}</p>
          <p className="text-sm text-muted-foreground">{cite.section}</p>
          <p className="mt-2 line-clamp-6 font-serif text-base leading-snug">{cite.passage}</p>
          <CiteTarget cite={cite} onNavigate={onNavigate} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

/** An AI answer with numbered sources. Each number opens the exact passage it rests on. */
export function CitedText({
  text,
  trials,
  onNavigate,
}: {
  text: string;
  trials?: Trial[] | undefined;
  onNavigate?: (() => void) | undefined;
}) {
  const { record } = useRecord();
  const { text: body, cites } = useMemo(
    () => numberCites(text, trials, record),
    [text, trials, record],
  );
  return (
    <div className="answer">
      <ReactMarkdown
        disallowedElements={["img"]}
        components={{
          a: ({ href, children }) => {
            const n = Number(/^#cite-(\d+)$/.exec(href ?? "")?.[1]);
            const cite = cites[n - 1];
            // Only our own numbered sources become links; anything else the AI writes stays plain text.
            return cite ? (
              <Chip n={n} cite={cite} onNavigate={onNavigate} />
            ) : (
              <span>{children}</span>
            );
          },
        }}
      >
        {body}
      </ReactMarkdown>
      {cites.length ? (
        <ol className="print-only">
          {cites.map((c, i) => (
            <li key={c.key}>
              {i + 1}. {c.title}, {c.section}
              {c.kind === "trial" ? ` (${c.url})` : ""}
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
