import styles from "./FilmEdges.module.css";

export default function FilmEdges({ frame }: { frame: number }) {
  const offset = { transform: `translateY(-${frame * 25}em)` };

  return (
    <div aria-hidden="true" className={styles.edges}>
      <div className={styles.left} style={offset} />
      <div className={styles.right} style={offset}>
        {Array.from({ length: 24 }, (_, index) => (
          <div key={index}>
            <span>{24 - index}</span>
            <span>{23 - index}A</span>
          </div>
        ))}
      </div>
    </div>
  );
}
