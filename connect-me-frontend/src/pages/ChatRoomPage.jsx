import { Fragment, useCallback, useState, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Client } from '@stomp/stompjs'
import styles from './ChatRoomPage.module.css'
import Avatar from '../components/Avatar'
import MediaPanel, { MEDIA_TABS } from '../components/MediaPanel'
import { BackIcon, MoreIcon, PinIcon, PlusIcon, SmileIcon } from '../components/icons'
import useAuthStore from '../store/useAuthStore'
import { getChatRoomDetail } from '../api/chatApi'
import { getFriends } from '../api/friendApi'
import { getMessages } from '../api/messageApi'
import { buildTimeline, formatTime } from '../utils/chatTimeline'

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  )
}

const EMOJIS = ['😀', '😂', '😊', '😍', '🤔', '😅', '😭', '😮', '👍', '👏', '🙏', '💪', '👌', '🙌', '👀', '🎉', '❤️', '🔥', '✅', '💡', '☕', '🍀', '📌', '🚀']

export default function ChatRoomPage() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const accessToken = useAuthStore((s) => s.accessToken)

  const [roomDetail, setRoomDetail] = useState(null)
  const [messages, setMessages] = useState([])
  const [friends, setFriends] = useState([])
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(true)
  const [connected, setConnected] = useState(false)

  const [menuOpen, setMenuOpen] = useState(false)
  const [emojiOpen, setEmojiOpen] = useState(false)
  const [mediaTab, setMediaTab] = useState(null)

  const clientRef = useRef(null)
  const inputRef = useRef(null)
  const bottomRef = useRef(null)

  const closeMedia = useCallback(() => setMediaTab(null), [])
  const openMedia = (tab) => {
    setMenuOpen(false)
    setEmojiOpen(false)
    setMediaTab(tab)
  }

  // 방을 옮기면 이전 방에서 열어 둔 것을 닫는다
  useEffect(() => {
    setMenuOpen(false)
    setEmojiOpen(false)
    setMediaTab(null)
  }, [roomId])

  // 열린 메뉴는 바깥을 누르거나 Esc로 닫는다
  useEffect(() => {
    if (!menuOpen && !emojiOpen) return
    const closeAll = () => { setMenuOpen(false); setEmojiOpen(false) }
    const onPointerDown = (e) => { if (!e.target.closest?.('[data-popover]')) closeAll() }
    const onKeyDown = (e) => { if (e.key === 'Escape') closeAll() }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen, emojiOpen])

  let myUserId = null
  try {
    if (accessToken) {
      myUserId = Number(JSON.parse(atob(accessToken.split('.')[1])).sub)
    }
  } catch {}

  useEffect(() => {
    Promise.all([
      getChatRoomDetail(roomId),
      getMessages(roomId),
    ]).then(([roomRes, msgRes]) => {
      setRoomDetail(roomRes.data)
      setMessages((msgRes.data?.messages ?? []).reverse())
    }).catch(() => {}).finally(() => setLoading(false))
  }, [roomId])

  const isGroup = roomDetail?.type === 'GROUP'

  // 메시지에는 보낸 사람의 번호만 있어서, 그룹에서는 친구 목록으로 이름을 찾는다
  useEffect(() => {
    if (!isGroup) return
    getFriends().then((res) => setFriends(res.data ?? [])).catch(() => {})
  }, [isGroup])

  useEffect(() => {
    if (!accessToken) return
    const client = new Client({
      brokerURL: 'ws://localhost:8080/ws',
      beforeConnect: () => {
        client.connectHeaders = {
          Authorization: `Bearer ${useAuthStore.getState().accessToken}`,
        }
      },
      onConnect: () => {
        setConnected(true)
        client.subscribe(`/sub/chat/${roomId}`, (msg) => {
          const message = JSON.parse(msg.body)
          setMessages((prev) => [...prev, message])
        })
      },
      onDisconnect: () => setConnected(false),
      // 네트워크가 갑자기 끊기면 onDisconnect 없이 이 콜백만 불린다
      onWebSocketClose: () => setConnected(false),
      reconnectDelay: 5000,
    })
    clientRef.current = client
    client.activate()
    return () => client.deactivate()
  }, [roomId, accessToken])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!inputText.trim() || !clientRef.current) return
    clientRef.current.publish({
      destination: `/pub/chat/${roomId}`,
      body: JSON.stringify({ type: 'TEXT', content: inputText.trim() }),
    })
    setInputText('')
  }

  const insertEmoji = (emoji) => {
    setInputText((prev) => prev + emoji)
    setEmojiOpen(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const senderName = (userId) => (
    isGroup ? friends.find((f) => f.userId === userId)?.name ?? '멤버' : roomDetail?.name
  )
  const pinned = roomDetail?.pinnedMessageId
    && messages.find((m) => m.id === roomDetail.pinnedMessageId && !m.deleted)
  const knownMembers = friends
    .filter((f) => roomDetail?.members?.some((m) => m.userId === f.userId))
    .slice(0, 3)
    .map((f) => f.name)
  const roomSummary = isGroup ? `멤버 ${roomDetail.members?.length ?? 0}명` : '1:1 대화'

  return (
    <div className={styles.room}>
      <div className={styles.container}>
        <header className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate('/chats')} aria-label="뒤로">
            <BackIcon />
          </button>
          <div className={styles.headerTextWrap}>
            <h2 className={styles.headerName}>{roomDetail?.name ?? '...'}</h2>
            <p className={styles.headerStatus}>{connected ? roomSummary : '연결 중...'}</p>
          </div>
          {isGroup ? (
            <div className={styles.memberStack} aria-hidden="true">
              {knownMembers.map((name, i) => <Avatar key={i} name={name} size={38} />)}
            </div>
          ) : (
            <Avatar name={roomDetail?.name} src={roomDetail?.profileImage} size={40} />
          )}
          <div className={styles.popoverWrap} data-popover>
            <button
              className={styles.iconBtn}
              aria-label="더보기"
              aria-expanded={menuOpen}
              onClick={() => { setEmojiOpen(false); setMenuOpen(!menuOpen) }}
            >
              <MoreIcon />
            </button>
            {menuOpen && (
              <div className={styles.menu}>
                {MEDIA_TABS.map(({ id, label }) => (
                  <button key={id} className={styles.menuItem} onClick={() => openMedia(id)}>{label}</button>
                ))}
              </div>
            )}
          </div>
        </header>

        {pinned && (
          <div className={styles.pinned}>
            <PinIcon size={18} />
            <strong className={styles.pinnedLabel}>고정된 메시지</strong>
            <p className={styles.pinnedText}>{pinned.content}</p>
          </div>
        )}

        <div className={styles.messageList}>
          {loading && <p className={styles.loadingText}>로딩 중...</p>}

          <div className={styles.timeline}>
            {buildTimeline(messages).map(({ message, day, joinsPrev, joinsNext, showTime }, idx) => {
              const isMine = message.senderId === myUserId
              const name = senderName(message.senderId)
              const rowClass = [
                styles.msgRow,
                isMine && styles.msgRowMine,
                joinsPrev && styles.joinsPrev,
                joinsNext && styles.joinsNext,
              ].filter(Boolean).join(' ')

              return (
                <Fragment key={message.id ?? idx}>
                  {day && <p className={styles.day}>{day}</p>}
                  <div className={rowClass}>
                    {!isMine && (
                      <div className={styles.avatarSlot}>
                        {!joinsPrev && <Avatar name={name} src={isGroup ? null : roomDetail?.profileImage} size={38} />}
                      </div>
                    )}
                    <div className={styles.msgBody}>
                      {isGroup && !isMine && !joinsPrev && <p className={styles.sender}>{name}</p>}
                      <div className={styles.bubbleLine}>
                        <div
                          className={`${styles.bubble} ${isMine ? styles.bubbleMine : styles.bubbleOther} ${message.deleted ? styles.bubbleDeleted : ''}`}
                        >
                          {message.deleted ? '삭제된 메시지입니다.' : (message.content ?? '')}
                        </div>
                        {showTime && <p className={styles.timeText}>{formatTime(message.createdAt)}</p>}
                      </div>
                    </div>
                  </div>
                </Fragment>
              )
            })}
          </div>

          <div ref={bottomRef} />
        </div>

        <div className={styles.inputBar}>
          <button className={styles.iconBtn} aria-label="미디어·파일 열기" title="미디어·파일" onClick={() => openMedia('media')}>
            <PlusIcon />
          </button>
          <input
            ref={inputRef}
            className={styles.inputField}
            type="text"
            placeholder="메시지 쓰기"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className={styles.popoverWrap} data-popover>
            <button
              className={styles.iconBtn}
              aria-label="이모지"
              aria-expanded={emojiOpen}
              onClick={() => { setMenuOpen(false); setEmojiOpen(!emojiOpen) }}
            >
              <SmileIcon />
            </button>
            {emojiOpen && (
              <div className={styles.emojiGrid}>
                {EMOJIS.map((emoji) => (
                  <button key={emoji} className={styles.emoji} onClick={() => insertEmoji(emoji)}>{emoji}</button>
                ))}
              </div>
            )}
          </div>
          <button
            className={`${styles.sendBtn} ${inputText.trim() ? styles.sendBtnReady : ''}`}
            onClick={handleSend}
            aria-label="전송"
          >
            <SendIcon />
          </button>
        </div>
      </div>

      {mediaTab && (
        <MediaPanel key={mediaTab} messages={messages} initialTab={mediaTab} onClose={closeMedia} />
      )}
    </div>
  )
}
