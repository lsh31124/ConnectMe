import { Outlet, useLocation, useMatch } from 'react-router-dom'
import ChatListPage from '../pages/ChatListPage'
import { NEUTRAL_TONE, toneFor, toneVars } from '../utils/tone'
import styles from './Workspace.module.css'

export function EmptyPane() {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>왼쪽에서 대화를 고르면 여기에 펼쳐집니다</p>
      <p className={styles.emptyHint}>대화방마다 색이 달라서, 지금 어느 방에 쓰고 있는지 바로 알 수 있어요.</p>
    </div>
  )
}

export default function Workspace() {
  const { pathname } = useLocation()
  const roomId = useMatch('/chats/:roomId')?.params.roomId
  const isIndex = pathname === '/chats'
  const tone = roomId ? toneFor(roomId) : NEUTRAL_TONE

  return (
    <div className={`${styles.desk} ${isIndex ? styles.showIndex : styles.showSheet}`}>
      <aside className={styles.index}>
        <ChatListPage />
      </aside>
      <main className={styles.sheet} style={toneVars(tone)}>
        <Outlet />
      </main>
    </div>
  )
}
