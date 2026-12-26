import styles from './Avatar.module.css'

const TINTS = [styles.tint0, styles.tint1, styles.tint2, styles.tint3, styles.tint4, styles.tint5]

function tintFor(name) {
  let hash = 0
  for (const ch of name) hash = (hash * 31 + ch.codePointAt(0)) >>> 0
  return TINTS[hash % TINTS.length]
}

export default function Avatar({ name, src, size = 48 }) {
  const label = name ?? ''
  return (
    <span
      className={`${styles.avatar} ${tintFor(label)}`}
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {src
        ? <img src={src} alt={label} className={styles.image} />
        : <span aria-hidden="true">{label.charAt(0).toUpperCase() || '?'}</span>
      }
    </span>
  )
}
