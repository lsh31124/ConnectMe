import styles from './BrandHero.module.css'

export default function BrandHero({ subtitle, compact = false }) {
  return (
    <div className={`${styles.hero} ${compact ? styles.compact : ''}`}>
      <h1 className={styles.wordmark} aria-label="Connect Me">
        <span className={styles.connect}>Connect</span>
        <span className={styles.me}>Me</span>
      </h1>
      <p className={styles.subtitle}>{subtitle}</p>
    </div>
  )
}
