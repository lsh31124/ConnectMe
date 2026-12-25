import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useMatch } from 'react-router-dom'
import styles from './ChatListPage.module.css'
import Avatar from '../components/Avatar'
import TabBar from '../components/TabBar'
import { getChatRooms, createDirectRoom } from '../api/chatApi'
import { searchUsers } from '../api/userApi'
import { toneFor, toneVars } from '../utils/tone'

function activeTab(pathname) {
  if (pathname.startsWith('/friends')) return 'friends'
  if (pathname.startsWith('/settings') || pathname.startsWith('/profile')) return 'more'
  return 'chats'
}

function roomPreview(room) {
  if (room.lastMessage) return room.lastMessage
  if (room.type === 'GROUP' && room.memberCount) return `멤버 ${room.memberCount}명`
  return null
}

function EditIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.35-4.35" />
    </svg>
  )
}

function EmptyBubbleIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
    </svg>
  )
}

export default function ChatListPage() {
  const { pathname } = useLocation()
  const openRoomId = useMatch('/chats/:roomId')?.params.roomId
  const [chatRooms, setChatRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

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

  const filtered = (chatRooms ?? []).filter((room) =>
    (room.name ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.headerTitle}>Messages</h1>
        <button className={styles.iconBtn} aria-label="새 채팅" onClick={() => setShowModal(true)}>
          <EditIcon />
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
          <span className={styles.searchIcon}><SearchIcon /></span>
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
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

        {!loading && !error && filtered.length === 0 && (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}><EmptyBubbleIcon /></span>
            <p className={styles.emptyText}>아직 채팅방이 없습니다</p>
          </div>
        )}

        {!loading && !error && filtered.map((room) => {
          const isOpen = String(room.id) === openRoomId
          const preview = roomPreview(room)
          return (
            <Link
              key={room.id}
              to={`/chats/${room.id}`}
              className={`${styles.chatItem} ${isOpen ? styles.chatItemOpen : ''}`}
              style={toneVars(toneFor(room.id))}
              aria-current={isOpen ? 'page' : undefined}
            >
              <div className={styles.profileWrap}>
                <Avatar name={room.name} src={room.profileImage} size={36} />
                {room.isOnline && <span className={styles.onlineDot} />}
              </div>

              <div className={styles.chatInfo}>
                <p className={styles.chatName}>{room.name}</p>
                {preview && <p className={styles.lastMessage}>{preview}</p>}
              </div>

              <div className={styles.chatMeta}>
                <span className={styles.timeText}>{room.lastMessageTime}</span>
                {room.unreadCount > 0 && (
                  <span className={styles.badge}>{room.unreadCount}</span>
                )}
              </div>
            </Link>
          )
        })}
      </div>

      <TabBar active={activeTab(pathname)} />
    </div>
  )
}