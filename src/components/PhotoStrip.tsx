import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  type Dispatch,
  type SetStateAction,
} from "react";

const flickr = "https://www.flickr.com/photos/vicentematus";
const photos = [
  {
    id: "53460566674",
    width: 1024,
    height: 683,
    alt: "Diners silhouetted against a tall window in Talcahuano",
  },
  {
    id: "52749849936",
    width: 767,
    height: 1024,
    alt: "A rider and steer at the Mulchén rodeo",
  },
  {
    id: "55022390918",
    width: 1023,
    height: 693,
    alt: "A person walking along the tracks at San Rosendo station",
  },
  {
    id: "52749838536",
    width: 1024,
    height: 683,
    alt: "Birds circling above a lone figure at the water’s edge",
  },
  {
    id: "52750335673",
    width: 1024,
    height: 638,
    alt: "Copies of La Estrella on a newspaper stand in Concepción",
  },
  {
    id: "52749837446",
    width: 683,
    height: 1024,
    alt: "A seated man looking toward the camera through an open doorway",
  },
];

function snapPositions(row: HTMLDivElement) {
  const end = row.scrollWidth - row.clientWidth;
  const positions = Array.from(row.children, (item) =>
    Math.min(
      end,
      item.getBoundingClientRect().left -
        row.getBoundingClientRect().left +
        row.scrollLeft
    )
  );
  return Array.from(new Set(positions));
}

export default function PhotoStrip({
  onFrameChange,
}: {
  onFrameChange: Dispatch<SetStateAction<number>>;
}) {
  const strip = useRef<HTMLDivElement>(null);

  const section = useRef<HTMLElement>(null);
  const target = useRef<number | null>(null);
  const current = useRef(0);

  const slide = useCallback(
    (direction: number) => {
      const row = strip.current;
      if (!row) return;
      const positions = snapPositions(row);
      if (positions.length < 2) return;
      const next =
        (current.current + direction + positions.length) % positions.length;
      const left = positions[next];
      if (left === undefined) return;
      current.current = next;
      target.current = left;
      row.scrollTo({ left });
      onFrameChange((frame) => frame + direction);
    },
    [onFrameChange]
  );

  useEffect(() => {
    const container = section.current;
    if (!container) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;

    function schedule(delay = 15000) {
      window.clearTimeout(timer);
      if (document.hidden || reducedMotion.matches) return;
      timer = window.setTimeout(() => {
        slide(1);
        schedule();
      }, delay);
    }

    function reset() {
      target.current = null;
      schedule();
    }

    schedule(2500);
    const events = ["pointerdown", "click", "keydown", "wheel"];
    events.forEach((event) => container.addEventListener(event, reset, true));
    reducedMotion.addEventListener("change", reset);
    document.addEventListener("visibilitychange", reset);
    return () => {
      window.clearTimeout(timer);
      events.forEach((event) =>
        container.removeEventListener(event, reset, true)
      );
      reducedMotion.removeEventListener("change", reset);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [slide]);

  return (
    <section ref={section} aria-label="Photography">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p>
          I also like to{" "}
          <a href={`${flickr}/?ref=vicentematus.cl`}>take photos</a> and love{" "}
          <a
            className="whitespace-nowrap"
            href="https://open.spotify.com/user/matusvicente?si=68ecaecd0a76408b"
          >
            <Image
              src="/img/logos/wu-tang.png"
              alt=""
              width={48}
              height={42}
              unoptimized
              className="mr-[0.25em] inline-block w-[1.1em] align-[-0.16em]"
            />
            hip hop music
          </a>
          .
        </p>
        <div className="-mr-2 flex">
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => slide(-1)}
            className="p-2 hover:text-white"
          >
            <ChevronLeftIcon className="h-5 w-5" />
          </button>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => slide(1)}
            className="p-2 hover:text-white"
          >
            <ChevronRightIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
      <div
        ref={strip}
        onScroll={({ currentTarget: row }) => {
          // Ignore intermediate snaps while the controls scroll across the strip.
          if (target.current !== null) {
            if (Math.abs(row.scrollLeft - target.current) < 1)
              target.current = null;
            return;
          }
          const positions = snapPositions(row);
          const nearest = positions.reduce(
            (best, x, i) =>
              Math.abs(x - row.scrollLeft) <
              Math.abs((positions[best] ?? 0) - row.scrollLeft)
                ? i
                : best,
            0
          );
          const delta = nearest - current.current;
          if (delta) {
            current.current = nearest;
            onFrameChange((frame) => frame + delta);
          }
        }}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        {photos.map(({ id, width, height, alt }) => (
          <a
            key={id}
            href={`${flickr}/${id}/?ref=vicentematus.cl`}
            className="shrink-0 snap-start focus-visible:outline-offset-[-3px]"
          >
            <Image
              src={`/img/photos/${id}.jpg`}
              alt={alt}
              width={width}
              height={height}
              sizes={
                width < height ? "144px" : "(max-width: 640px) 240px, 288px"
              }
              className="h-40 w-auto max-w-none sm:h-48"
            />
          </a>
        ))}
      </div>
    </section>
  );
}
