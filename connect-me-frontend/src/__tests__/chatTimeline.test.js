import { describe, it, expect } from 'vitest'
import { buildTimeline, formatGap, formatDay } from '../utils/chatTimeline'

const msg = (id, senderId, createdAt) => ({ id, senderId, createdAt, content: `m${id}` })

describe('formatGap', () => {
  it('한 시간 미만이면 표시하지 않는다', () => {
    expect(formatGap(59 * 60000)).toBeNull()
  })

  it('시간과 분을 읽기 쉽게 표시한다', () => {
    expect(formatGap(60 * 60000)).toBe('1시간 뒤')
    expect(formatGap(80 * 60000)).toBe('1시간 20분 뒤')
  })
})

describe('formatDay', () => {
  const now = new Date('2026-12-25T12:00:00')

  it('오늘과 어제는 말로, 나머지는 날짜로 표시한다', () => {
    expect(formatDay('2026-12-25T09:00:00', now)).toBe('오늘')
    expect(formatDay('2026-12-24T23:59:00', now)).toBe('어제')
    expect(formatDay('2026-12-21T09:00:00', now)).toBe('12월 21일 월요일')
  })

  it('해가 다르면 연도를 붙인다', () => {
    expect(formatDay('2025-12-21T09:00:00', now)).toBe('2025년 12월 21일 일요일')
  })
})

describe('buildTimeline', () => {
  it('날짜가 바뀌는 첫 메시지에만 날짜를 붙인다', () => {
    const rows = buildTimeline([
      msg(1, 1, '2026-12-24T10:00:00'),
      msg(2, 1, '2026-12-24T10:01:00'),
      msg(3, 1, '2026-12-25T10:01:00'),
    ])
    expect(rows.map((r) => Boolean(r.day))).toEqual([true, false, true])
    expect(rows[2].gap).toBeNull()
  })

  it('한 시간 이상 비면 간격을 표시하고 묶음을 끊는다', () => {
    const rows = buildTimeline([
      msg(1, 1, '2026-12-25T10:00:00'),
      msg(2, 1, '2026-12-25T12:30:00'),
    ])
    expect(rows[1].gap).toBe('2시간 30분 뒤')
    expect(rows[0].joinsNext).toBe(false)
    expect(rows[1].joinsPrev).toBe(false)
  })

  it('같은 분에 이어 보낸 메시지는 마지막에만 시간을 표시한다', () => {
    const rows = buildTimeline([
      msg(1, 1, '2026-12-25T10:00:00'),
      msg(2, 1, '2026-12-25T10:00:30'),
      msg(3, 2, '2026-12-25T10:00:40'),
    ])
    expect(rows.map((r) => r.showTime)).toEqual([false, true, true])
    expect(rows[0].joinsNext).toBe(true)
    expect(rows[1].joinsNext).toBe(false)
  })

  it('createdAt이 없어도 깨지지 않는다', () => {
    const rows = buildTimeline([msg(1, 1, null), msg(2, 1, undefined)])
    expect(rows).toHaveLength(2)
    expect(rows.every((r) => !r.day && !r.gap)).toBe(true)
  })
})
