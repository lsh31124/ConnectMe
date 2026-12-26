import { Outlet, useLocation, useMatch } from 'react-router-dom'
import ChatListPage from '../pages/ChatListPage'
import SidebarProfile from './SidebarProfile'
import TabBar from './TabBar'
import styles from './Workspace.module.css'

export function EmptyPane() {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>왼쪽에서 대화를 고르면 여기에 열려요</p>
      <p className={styles.emptyHint}>새로 시작하려면 목록 위의 + 버튼을 누르세요.</p>
    </div>
  )
}

/** 넓은 화면은 목록과 내용을 나란히, 좁은 화면은 하나씩 보여준다. */
export default function Workspace() {
  const isIndex = useLocation().pathname === '/chats'
  const inRoom = Boolean(useMatch('/chats/:roomId'))
  const isCreatingGroup = Boolean(useMatch('/groups/new'))

  return (
    <div className={`${styles.workspace} ${isIndex ? styles.showSidebar : styles.showContent}`}>
      <aside className={styles.sidebar}>
        <ChatListPage />
        <SidebarProfile />
      </aside>
      <main className={styles.content}>
        <Outlet />
      </main>
      {!inRoom && !isCreatingGroup && <TabBar />}
    </div>
  )
}
