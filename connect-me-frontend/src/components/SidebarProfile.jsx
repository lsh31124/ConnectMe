import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import Avatar from './Avatar'
import { FriendsIcon, GearIcon } from './icons'
import { getMyProfile } from '../api/userApi'
import styles from './SidebarProfile.module.css'

const linkClass = ({ isActive }) => `${styles.iconLink} ${isActive ? styles.iconLinkActive : ''}`

/** 넓은 화면의 사이드바 아래쪽: 내 프로필과 친구, 설정으로 가는 길 */
export default function SidebarProfile() {
  const { pathname } = useLocation()
  const [profile, setProfile] = useState(null)

  // 프로필을 고치고 나온 뒤에도 최신 이름이 보이도록 화면을 옮길 때 다시 읽는다
  useEffect(() => {
    getMyProfile().then((res) => setProfile(res.data)).catch(() => {})
  }, [pathname])

  return (
    <div className={styles.wrap}>
      <Link to="/profile" className={styles.me} aria-label="내 프로필">
        <Avatar name={profile?.name} src={profile?.profileImage} size={40} />
        <span className={styles.text}>
          <span className={styles.name}>{profile?.name ?? '내 프로필'}</span>
          {profile?.statusMessage && <span className={styles.status}>{profile.statusMessage}</span>}
        </span>
      </Link>
      <NavLink to="/friends" className={linkClass} aria-label="친구 목록" title="친구"><FriendsIcon /></NavLink>
      <NavLink to="/settings" className={linkClass} aria-label="설정 열기" title="설정"><GearIcon /></NavLink>
    </div>
  )
}
