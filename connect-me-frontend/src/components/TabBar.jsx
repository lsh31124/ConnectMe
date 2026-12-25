import { NavLink } from 'react-router-dom'
import { ChatIcon, FriendsIcon, PersonIcon, GearIcon } from './icons'
import styles from './TabBar.module.css'

const TABS = [
  { to: '/chats', label: '대화', Icon: ChatIcon },
  { to: '/friends', label: '친구', Icon: FriendsIcon },
  { to: '/profile', label: '프로필', Icon: PersonIcon },
  { to: '/settings', label: '설정', Icon: GearIcon },
]

/** 좁은 화면의 하단 메뉴. 넓은 화면에서는 SidebarProfile이 대신한다. */
export default function TabBar() {
  return (
    <nav className={styles.tabBar}>
      {TABS.map(({ to, label, Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => `${styles.tabItem} ${isActive ? styles.tabItemActive : ''}`}
        >
          <span className={styles.iconWrap}><Icon /></span>
          {label}
        </NavLink>
      ))}
    </nav>
  )
}
