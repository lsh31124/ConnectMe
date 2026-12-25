const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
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

export function formatGap(ms) {
  if (!(ms >= HOUR)) return null
  const hours = Math.floor(ms / HOUR)
  const minutes = Math.floor((ms % HOUR) / MINUTE)
  return minutes ? `${hours}시간 ${minutes}분 뒤` : `${hours}시간 뒤`
}

/** 메시지 목록에 날짜, 대화가 비었던 시간, 묶음 정보를 붙인다. */
export function buildTimeline(messages, now = new Date()) {
  const rows = messages.map((message, i) => {
    const prev = messages[i - 1]
    const at = message.createdAt ? new Date(message.createdAt) : null
    const prevAt = prev?.createdAt ? new Date(prev.createdAt) : null

    const isNewDay = Boolean(at) && (!prevAt || +startOfDay(at) !== +startOfDay(prevAt))
    const gap = at && prevAt && !isNewDay ? formatGap(at - prevAt) : null

    return {
      message,
      day: isNewDay ? formatDay(at, now) : null,
      gap,
      joinsPrev: Boolean(prev) && prev.senderId === message.senderId && !isNewDay && !gap,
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
