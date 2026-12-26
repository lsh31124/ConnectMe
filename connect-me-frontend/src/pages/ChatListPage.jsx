import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useMatch } from 'react-router-dom'
import styles from './ChatListPage.module.css'
import Avatar from '../components/Avatar'
import { FriendsIcon, PinIcon, PlusIcon, SearchIcon } from '../components/icons'
import { getChatRooms, createDirectRoom } from '../api/chatApi'
import { searchUsers } from '../api/userApi'
import { loadPinnedRooms, savePinnedRooms } from '../utils/pinnedRooms'

function roomPreview(room) {
  if (room.lastMessage) return room.lastMessage
  return room.type === 'GROUP' ? `멤버 ${room.memberCount}명` : '1:1 대화'
}

function EmptyBubbleIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
    </svg>
  )
}

function RoomLink({ room, isOpen, children }) {
  return (
    <Link
      to={`/chats/${room.id}`}
      className={`${styles.chatItem} ${isOpen ? styles.chatItemOpen : ''}`}
      aria-current={isOpen ? 'page' : undefined}
    >
      <div className={styles.profileWrap}>
        <Avatar name={room.name} src={room.profileImage} size={42} />
        {room.isOnline && <span className={styles.onlineDot} />}
      </div>

      <div className={styles.chatInfo}>
        <p className={styles.chatName}>{room.name}</p>
        {children}
      </div>

      <div className={styles.chatMeta}>
        <span className={styles.timeText}>{room.lastMessageTime}</span>
        {room.unreadCount > 0 && (
          <span className={styles.badge}>{room.unreadCount}</span>
        )}
      </div>
    </Link>
  )
}

export default function ChatListPage() {
  const { pathname } = useLocation()
  const openRoomId = useMatch('/chats/:roomId')?.params.roomId
  const [chatRooms, setChatRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [view, setView] = useState('all')
  const [pinnedIds, setPinnedIds] = useState(loadPinnedRooms)

  const [showModal, setShowModal] = useState(false)
  const [userQuery, setUserQuery] = useState('')
  const [userResults, setUserResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [creating, setCreating] = useState(false)
  const searchTimer = useRef(null)

  useEffect(() => {
    getChatRooms()
      .then((res) => setChatRooms(res.data ?? []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [pathname])

  useEffect(() => {
    if (!userQuery.trim()) { setUserResults([]); return }
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      setSearching(true)
      searchUsers(userQuery)
        .then((res) => setUserResults(res.data ?? []))
        .catch(() => setUserResults([]))
        .finally(() => setSearching(false))
    }, 400)
  }, [userQuery])

  const handleStartChat = async (targetUserId) => {
    setCreating(true)
    try {
      await createDirectRoom(targetUserId)
      setShowModal(false)
      setUserQuery('')
      setUserResults([])
      setLoading(true)
      getChatRooms()
        .then((res) => setChatRooms(res.data ?? []))
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false))
    } catch (err) {
      alert(err.message)
    } finally {
      setCreating(false)
    }
  }

  const togglePin = (roomId) => {
    const next = pinnedIds.includes(roomId)
      ? pinnedIds.filter((id) => id !== roomId)
      : [...pinnedIds, roomId]
    setPinnedIds(next)
    savePinnedRooms(next)
  }

  const filtered = (chatRooms ?? []).filter((room) =>
    (view === 'all' || room.type === 'GROUP')
    && (room.name ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  )
  const pinnedGroups = filtered.filter((room) => pinnedIds.includes(room.id))

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.headerTitle}>Connect Me</h1>
        <button className={styles.iconBtn} aria-label="새 채팅" onClick={() => setShowModal(true)}>
          <PlusIcon />
        </button>
      </header>

      {showModal && (
        <div className={styles.modalOverlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <span className={styles.modalTitle}>새 채팅 시작</span>
              <button className={styles.modalClose} aria-label="닫기" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <input
              className={styles.modalInput}
              type="text"
              placeholder="이메일 또는 전화번호로 검색"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              autoFocus
            />
            <Link to="/groups/new" className={`${styles.userItem} ${styles.newGroup}`} onClick={() => setShowModal(false)}>
              <span className={styles.newGroupIcon}><FriendsIcon /></span>
              <span className={styles.userName}>그룹 만들기</span>
            </Link>
            <div className={styles.modalResults}>
              {searching && <p className={styles.modalHint}>검색 중...</p>}
              {!searching && userQuery && userResults.length === 0 && (
                <p className={styles.modalHint}>검색 결과가 없습니다.</p>
              )}
              {userResults.map((user) => (
                <button
                  key={user.id}
                  className={styles.userItem}
                  onClick={() => handleStartChat(user.id)}
                  disabled={creating}
                >
                  <Avatar name={user.name} size={44} />
                  <span className={styles.userInfo}>
                    <span className={styles.userName}>{user.name}</span>
                    <span className={styles.userEmail}>{user.email}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className={styles.searchWrap}>
        <div className={styles.searchInner}>
          <span className={styles.searchIcon}><SearchIcon size={17} /></span>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="대화방 이름 검색"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className={styles.views} role="group" aria-label="대화 종류">
        {[['all', '전체'], ['group', '그룹']].map(([id, label]) => (
          <button
            key={id}
            className={`${styles.viewBtn} ${view === id ? styles.viewBtnActive : ''}`}
            aria-pressed={view === id}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className={styles.listWrap}>
        {loading && (
          <div className={styles.loadingWrap}>
            <div className={styles.spinner} />
            <p className={styles.loadingText}>로딩 중...</p>
          </div>
        )}

        {!loading && error && (
          <p className={styles.errorText}>{error}</p>
        )}

        {!loading && !error && filtered.length === 0 && view === 'all' && (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}><EmptyBubbleIcon /></span>
            <p className={styles.emptyText}>아직 채팅방이 없습니다</p>
          </div>
        )}

        {!loading && !error && view === 'all' && filtered.map((room) => (
          <RoomLink key={room.id} room={room} isOpen={String(room.id) === openRoomId}>
            <p className={styles.lastMessage}>{roomPreview(room)}</p>
          </RoomLink>
        ))}

        {!loading && !error && view === 'group' && (
          <>
            {pinnedGroups.length > 0 && (
              <section aria-label="고정한 그룹">
                <h2 className={styles.sectionTitle}>고정한 그룹</h2>
                <div className={styles.pinnedRow}>
                  {pinnedGroups.map((room) => (
                    <Link key={room.id} to={`/chats/${room.id}`} className={styles.pinnedItem}>
                      <Avatar name={room.name} src={room.profileImage} size={52} />
                      <span className={styles.pinnedName}>{room.name}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>그룹 채팅 <span className={styles.sectionCount}>{filtered.length}</span></h2>
              <Link to="/groups/new" className={styles.createLink}><PlusIcon size={16} />그룹 만들기</Link>
            </div>

            {filtered.map((room) => {
              const isPinned = pinnedIds.includes(room.id)
              return (
                <div key={room.id} className={styles.groupRow}>
                  <RoomLink room={room} isOpen={String(room.id) === openRoomId}>
                    <p className={styles.memberCount}>멤버 {room.memberCount}명</p>
                    {room.lastMessage && <p className={styles.lastMessage}>{room.lastMessage}</p>}
                  </RoomLink>
                  <button
                    className={`${styles.pinBtn} ${isPinned ? styles.pinBtnOn : ''}`}
                    aria-label={`${room.name} 고정${isPinned ? ' 해제' : ''}`}
                    title={isPinned ? '고정 해제' : '위에 고정'}
                    onClick={() => togglePin(room.id)}
                  >
                    <PinIcon size={18} />
                  </button>
                </div>
              )
            })}
          </>
        )}
      </div>
    </div>
  )
}