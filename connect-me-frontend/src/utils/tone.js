// 대화방마다 고정된 색 한 쌍. tint는 탭과 머리글, ink는 그 위의 글자와 내 말풍선에 쓴다.
const TONES = [
  { tint: '#a9dcd6', ink: '#0b4a50' },
  { tint: '#ffc0c8', ink: '#84233f' },
  { tint: '#c3cdf7', ink: '#2b3a86' },
  { tint: '#f6d982', ink: '#5a4200' },
  { tint: '#e5bfe0', ink: '#6a2860' },
  { tint: '#c3dfa4', ink: '#2f4f14' },
]

export const NEUTRAL_TONE = { tint: '#d6ecea', ink: '#0f5c63' }

export function toneFor(key) {
  const text = String(key ?? '')
  if (/^\d+$/.test(text)) return TONES[Number(text) % TONES.length]
  let hash = 0
  for (const ch of text) hash = (hash * 31 + ch.codePointAt(0)) >>> 0
  return TONES[hash % TONES.length]
}

export function toneVars({ tint, ink }) {
  return { '--tone-tint': tint, '--tone-ink': ink }
}
