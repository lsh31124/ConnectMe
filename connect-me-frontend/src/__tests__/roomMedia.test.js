import { describe, it, expect } from 'vitest'
import { collectMedia, formatFileSize, fileKind } from '../utils/roomMedia'

describe('collectMedia', () => {
  it('메시지를 사진, 파일, 링크로 나누고 최신순으로 놓는다', () => {
    const { photos, files, links } = collectMedia([
      { id: 1, type: 'IMAGE', fileUrl: 'https://a.com/1.png', fileName: '1.png' },
      { id: 2, type: 'FILE', fileUrl: 'https://a.com/2.pdf', fileName: '2.pdf' },
      { id: 3, type: 'TEXT', content: '여기 봐 https://example.com/a, 그리고 http://b.kr.' },
      { id: 4, type: 'IMAGE', fileUrl: 'https://a.com/4.png', fileName: '4.png' },
    ])
    expect(photos.map((p) => p.id)).toEqual([4, 1])
    expect(files.map((f) => f.id)).toEqual([2])
    expect(links.map((l) => l.url)).toEqual(['https://example.com/a', 'http://b.kr'])
  })

  it('삭제된 메시지와 http가 아닌 주소는 뺀다', () => {
    const { photos, links } = collectMedia([
      { id: 1, type: 'IMAGE', deleted: true, fileUrl: null },
      { id: 2, type: 'TEXT', deleted: true, content: null },
      { id: 3, type: 'TEXT', content: 'javascript:alert(1)' },
    ])
    expect(photos).toEqual([])
    expect(links).toEqual([])
  })
})

describe('파일 표시', () => {
  it('크기를 읽기 쉬운 단위로 바꾼다', () => {
    expect(formatFileSize(512)).toBe('512B')
    expect(formatFileSize(842 * 1024)).toBe('842KB')
    expect(formatFileSize(2.4 * 1024 * 1024)).toBe('2.4MB')
    expect(formatFileSize(null)).toBe('')
  })

  it('확장자로 종류를 나눈다', () => {
    expect(fileKind('a.PDF')).toBe('pdf')
    expect(fileKind('a.docx')).toBe('doc')
    expect(fileKind('a.xlsx')).toBe('sheet')
    expect(fileKind('이름없음')).toBe('etc')
  })
})
