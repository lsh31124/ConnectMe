import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Avatar from '../components/Avatar'
import { BackIcon, CameraIcon, CheckIcon, CloseIcon, SearchIcon } from '../components/icons'
import { getFriends } from '../api/friendApi'
import { createGroupRoom } from '../api/chatApi'
import styles from './GroupCreatePage.module.css'

export default function GroupCreatePage() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [friends, setFriends] = useState([])
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getFriends()
      .then((res) => setFriends(res.data ?? []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const isSelected = (friend) => selected.some((f) => f.userId === friend.userId)
  const toggle = (friend) => setSelected((prev) => (
    prev.some((f) => f.userId === friend.userId)
      ? prev.filter((f) => f.userId !== friend.userId)
      : [...prev, friend]
  ))

  const keyword = query.trim().toLowerCase()
  const shown = friends.filter((f) => `${f.name} ${f.email}`.toLowerCase().includes(keyword))
  const canCreate = Boolean(name.trim()) && selected.length > 0 && !creating

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!canCreate) return
    setCreating(true)
    setError('')
    try {
      const res = await createGroupRoom({ name: name.trim(), memberIds: selected.map((f) => f.userId) })
      navigate(`/chats/${res.data.id}`, { replace: true })
    } catch (err) {
      setError(err.message)
      setCreating(false)
    }
  }

  return (
    <form className={styles.container} onSubmit={handleSubmit}>
      <header className={styles.header}>
        <button type="button" className={styles.backBtn} onClick={() => navigate('/chats')} aria-label="뒤로">
          <BackIcon />
        </button>
        <h1 className={styles.title}>새 그룹</h1>
      </header>

      <div className={styles.scroll}>
        <div className={styles.identity}>
          <button type="button" className={styles.photo} aria-label="그룹 사진 (준비 중)" title="그룹 사진은 준비 중이에요" disabled>
            <CameraIcon size={28} />
          </button>
          <div className={styles.nameField}>
            <label htmlFor="group-name" className={styles.label}>그룹 이름</label>
            <input
              id="group-name"
              className={styles.nameInput}
              value={name}
              maxLength={100}
              placeholder="예: 주말 여행"
              autoComplete="off"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </div>

        {selected.length > 0 && (
          <ul className={styles.chips} aria-label="고른 친구">
            {selected.map((friend) => (
              <li key={friend.userId} className={styles.chip}>
                <Avatar name={friend.name} size={28} />
                {friend.name}
                <button type="button" className={styles.chipRemove} aria-label={`${friend.name} 빼기`} onClick={() => toggle(friend)}>
                  <CloseIcon size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className={styles.search}>
          <SearchIcon size={18} />
          <input
            className={styles.searchInput}
            placeholder="친구 검색"
            aria-label="친구 검색"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault() }}
          />
        </div>

        <h2 className={styles.listTitle}>친구</h2>
        {loading && <p className={styles.hint}>불러오는 중...</p>}
        {!loading && !error && friends.length === 0 && (
          <p className={styles.hint}>
            그룹에 넣을 친구가 아직 없어요. <Link to="/friends">친구 화면 열기</Link>
          </p>
        )}
        {friends.length > 0 && shown.length === 0 && (
          <p className={styles.hint}>검색한 이름이나 이메일의 친구가 없어요.</p>
        )}
        <div className={styles.friends}>
          {shown.map((friend) => (
            <label key={friend.userId} className={styles.friend}>
              <Avatar name={friend.name} size={44} />
              <span className={styles.friendText}>
                <span className={styles.friendName}>{friend.name}</span>
                <span className={styles.friendEmail}>{friend.email}</span>
              </span>
              <input type="checkbox" className={styles.check} checked={isSelected(friend)} onChange={() => toggle(friend)} />
              <span className={styles.box}><CheckIcon size={16} /></span>
            </label>
          ))}
        </div>
      </div>

      <div className={styles.footer}>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <button type="submit" className={styles.submit} disabled={!canCreate}>
          {creating ? '만드는 중...' : `그룹 만들기${selected.length ? ` (${selected.length}명)` : ''}`}
        </button>
      </div>
    </form>
  )
}
