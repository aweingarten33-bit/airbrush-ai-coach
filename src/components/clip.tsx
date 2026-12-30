import { Play } from "lucide-react";
import { useState } from "react";

export type VideoClip = {
  /** The owner's own YouTube upload. Never a copy of the file. */
  id: string;
  title: string;
  /** Seconds. The player stops here, so only the part about talc is shown. */
  end?: number;
  caption: string;
  credit: string;
};

/** Nothing is asked of YouTube until the reader taps play. */
export function Clip({ clip }: { clip: VideoClip }) {
  const [on, setOn] = useState(false);
  const embed = `https://www.youtube-nocookie.com/embed/${clip.id}?autoplay=1&playsinline=1&rel=0${clip.end ? `&end=${clip.end}` : ""}`;
  // The shared phone preview blocks outside players, so there it opens on YouTube.
  const preview = import.meta.env["VITE_PREVIEW"] === "1";
  const watch = `https://www.youtube.com/watch?v=${clip.id}`;
  const face = (
    <>
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-navy-deep">
        <Play className="ml-1 h-7 w-7" aria-hidden />
      </span>
      <span className="px-6 font-serif text-2xl leading-tight">{clip.title}</span>
    </>
  );
  const box =
    "flex aspect-video w-full flex-col items-center justify-center gap-4 rounded-2xl bg-navy-deep text-center text-white";
  return (
    <figure className="no-print my-8">
      {on ? (
        <iframe
          src={embed}
          title={clip.title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="aspect-video w-full rounded-2xl bg-navy-deep"
        />
      ) : preview ? (
        <a href={watch} target="_blank" rel="noreferrer" className={box}>
          {face}
        </a>
      ) : (
        <button type="button" onClick={() => setOn(true)} className={box}>
          {face}
        </button>
      )}
      <figcaption className="mt-3 text-lg">
        {clip.caption}
        <span className="mt-1 block text-[0.9375rem] text-muted-foreground">
          The video plays from YouTube, which can see that you watched it.
        </span>
        <a
          href={watch}
          target="_blank"
          rel="noreferrer"
          className="mt-1 block text-[0.9375rem] text-muted-foreground underline underline-offset-4"
        >
          {clip.credit}
        </a>
      </figcaption>
    </figure>
  );
}
