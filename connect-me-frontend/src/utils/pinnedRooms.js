const KEY = 'pinnedRooms'

/** 방 고정 API가 없어서 이 브라우저에만 저장한다. */
export function loadPinnedRooms() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(ids) ? ids : []
  } catch {
    return []
  }
}

export function savePinnedRooms(ids) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids))
  } catch { /* 저장이 막힌 브라우저에서는 새로고침 전까지만 유지된다 */ }
}
