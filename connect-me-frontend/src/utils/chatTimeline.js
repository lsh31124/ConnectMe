const HOUR = 60 * 60 * 1000
const DAY = 24 * HOUR

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

export function formatTime(value) {
  if (!value) return ''
  return new Date(value).toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })
}

export function formatDay(value, now = new Date()) {
  const date = new Date(value)
  const daysAgo = Math.round((startOfDay(now) - startOfDay(date)) / DAY)
  if (daysAgo === 0) return '오늘'
  if (daysAgo === 1) return '어제'
  return date.toLocaleDateString('ko-KR', {
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })
}

/** 메시지 목록에 날짜와 묶음 정보를 붙인다. 날이 바뀌거나 한 시간 이상 비면 묶음을 끊는다. */
export function buildTimeline(messages, now = new Date()) {
  const rows = messages.map((message, i) => {
    const prev = messages[i - 1]
    const at = message.createdAt ? new Date(message.createdAt) : null
    const prevAt = prev?.createdAt ? new Date(prev.createdAt) : null

    const isNewDay = Boolean(at) && (!prevAt || +startOfDay(at) !== +startOfDay(prevAt))
    const isLongGap = Boolean(at && prevAt) && at - prevAt >= HOUR

    return {
      message,
      day: isNewDay ? formatDay(at, now) : null,
      joinsPrev: Boolean(prev) && prev.senderId === message.senderId && !isNewDay && !isLongGap,
    }
  })

  return rows.map((row, i) => {
    const next = rows[i + 1]
    const joinsNext = Boolean(next?.joinsPrev)
    const showTime = !joinsNext
      || formatTime(row.message.createdAt) !== formatTime(next.message.createdAt)
    return { ...row, joinsNext, showTime }
  })
}
