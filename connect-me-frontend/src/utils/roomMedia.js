const URL_PATTERN = /https?:\/\/[^\s<>"']+/g
const TRAILING_PUNCTUATION = /[.,!?;:)\]}]+$/

const KINDS = {
  pdf: ['pdf'],
  doc: ['doc', 'docx', 'hwp', 'hwpx', 'txt', 'md'],
  sheet: ['xls', 'xlsx', 'csv'],
}

/** 대화 메시지(오래된 순)에서 사진, 파일, 링크를 골라 최신순으로 돌려준다. */
export function collectMedia(messages) {
  const visible = messages.filter((m) => !m.deleted).reverse()
  return {
    photos: visible.filter((m) => m.type === 'IMAGE'),
    files: visible.filter((m) => m.type === 'FILE'),
    links: visible.flatMap((m) => (
      (m.content?.match(URL_PATTERN) ?? []).map((raw, i) => ({
        id: `${m.id}-${i}`,
        url: raw.replace(TRAILING_PUNCTUATION, ''),
        createdAt: m.createdAt,
      }))
    )),
  }
}

export function formatFileSize(bytes) {
  if (bytes == null) return ''
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)}KB`
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`
}

export function fileKind(name = '') {
  const extension = name.split('.').pop().toLowerCase()
  return Object.keys(KINDS).find((kind) => KINDS[kind].includes(extension)) ?? 'etc'
}
