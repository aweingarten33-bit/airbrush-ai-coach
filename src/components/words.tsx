import * as Popover from "@radix-ui/react-popover";
import { Link } from "@tanstack/react-router";

import { cutAtWords, type Word } from "@/content/words";

/** A paragraph whose hard words can be tapped for their meaning. */
export function Explained({ text, words }: { text: string; words: Word[] | undefined }) {
  if (!words) return <>{text}</>;
  return (
    <>
      {cutAtWords(text, words).map((part) =>
        typeof part === "string" ? (
          part
        ) : (
          <Popover.Root key={part.word.id}>
            <Popover.Trigger className="cursor-help underline decoration-dotted decoration-2 underline-offset-4">
              {part.text}
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                sideOffset={8}
                collisionPadding={16}
                className="z-[60] w-72 rounded-2xl bg-white p-4 text-lg shadow-xl"
              >
                <p className="font-semibold">{part.word.word}</p>
                <p className="mt-1">{part.word.means}</p>
                <Link to="/words" className="mt-3 inline-block underline underline-offset-4">
                  All plain words
                </Link>
                <Popover.Arrow className="fill-white" />
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        ),
      )}
    </>
  );
}
