import { useNavigate, Link } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'
import TabBar from '../components/TabBar'
import styles from './SettingsPage.module.css'

function ChevronIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18l6-6-6-6" />
    </svg>
  )
}

function PersonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0110 0v4" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 01-3.46 0" />
    </svg>
  )
}

function LogoutIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

export default function SettingsPage() {
  const navigate = useNavigate()
  const logoutAction = useAuthStore((s) => s.logoutAction)

  const handleLogout = async () => {
    await logoutAction()
    navigate('/login', { replace: true })
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.headerTitle}>설정</h1>
      </header>

      <div className={styles.body}>
        <section className={styles.section}>
          <p className={styles.sectionLabel}>계정</p>
          <Link to="/profile" className={styles.menuItem}>
            <span className={styles.menuIcon}><PersonIcon /></span>
            <span className={styles.menuText}>내 프로필</span>
            <span className={styles.menuArrow}><ChevronIcon /></span>
          </Link>
          <div className={`${styles.menuItem} ${styles.menuItemDisabled}`} aria-disabled="true">
            <span className={styles.menuIcon}><LockIcon /></span>
            <span className={styles.menuText}>개인정보 보호</span>
            <span className={styles.menuArrow}><ChevronIcon /></span>
          </div>
        </section>

        <section className={styles.section}>
          <p className={styles.sectionLabel}>앱</p>
          <div className={`${styles.menuItem} ${styles.menuItemDisabled}`} aria-disabled="true">
            <span className={styles.menuIcon}><BellIcon /></span>
            <span className={styles.menuText}>알림</span>
            <span className={styles.menuArrow}><ChevronIcon /></span>
          </div>
        </section>

        <section className={styles.section}>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            <span className={styles.menuIcon}><LogoutIcon /></span>
            <span className={styles.logoutText}>로그아웃</span>
          </button>
        </section>
      </div>

      <TabBar active="more" />
    </div>
  )
}