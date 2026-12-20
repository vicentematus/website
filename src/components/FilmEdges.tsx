import { useEffect, useRef } from "react";
import styles from "./FilmEdges.module.css";

export default function FilmEdges({ frame }: { frame: number }) {
  const roll = useRef<HTMLDivElement>(null);
  const previous = useRef(frame);

  useEffect(() => {
    const direction = Math.sign(frame - previous.current);
    previous.current = frame;
    if (
      !direction ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    // The new labels are already in place. Start one frame back.
    const animation = roll.current?.animate(
      [
        { transform: `translateY(${-25 * direction}em)` },
        { transform: `translateY(${0.12 * direction}em)`, offset: 0.85 },
        { transform: "translateY(0)" },
      ],
      { duration: 540, easing: "cubic-bezier(0.32, 0.02, 0.16, 1)" }
    );
    return () => animation?.cancel();
  }, [frame]);

  return (
    <div aria-hidden="true" className={styles.edges}>
      <div ref={roll} className={styles.roll}>
        <div className={styles.left} />
        <div className={styles.right}>
          {Array.from({ length: 24 }, (_, index) => {
            const number = ((24 + (frame % 36) - index + 36) % 36) + 1;
            return (
              <div key={index}>
                <span>{number}</span>
                <span>{number - 1}A</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
