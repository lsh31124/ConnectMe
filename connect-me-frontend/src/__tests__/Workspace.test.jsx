import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Workspace, { EmptyPane } from '../components/Workspace'
import { toneFor } from '../utils/tone'
import * as chatApi from '../api/chatApi'

vi.mock('../api/chatApi')

const renderAt = (path) => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route element={<Workspace />}>
        <Route path="/chats" element={<EmptyPane />} />
        <Route path="/chats/:roomId" element={<p>대화 내용</p>} />
      </Route>
    </Routes>
  </MemoryRouter>
)

beforeEach(() => {
  vi.resetAllMocks()
  chatApi.getChatRooms.mockResolvedValue({
    data: [
      { id: 1, name: '김서연', type: 'DIRECT', memberCount: 2 },
      { id: 2, name: '디자인팀', type: 'GROUP', memberCount: 6 },
    ],
  })
})

describe('Workspace', () => {
  it('대화 목록과 열린 화면을 함께 렌더링한다', async () => {
    renderAt('/chats/2')
    expect(screen.getByText('대화 내용')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('김서연')).toBeInTheDocument())
  })

  it('열린 대화방의 탭만 현재 위치로 표시한다', async () => {
    renderAt('/chats/2')
    const open = await screen.findByRole('link', { name: /디자인팀/ })
    expect(open).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: /김서연/ })).not.toHaveAttribute('aria-current')
  })

  it('선택한 대화가 없으면 안내를 보여준다', () => {
    renderAt('/chats')
    expect(screen.getByText(/대화를 고르면/)).toBeInTheDocument()
  })

  it('그룹 대화방은 미리보기가 없을 때 인원수를 보여준다', async () => {
    renderAt('/chats')
    expect(await screen.findByText('멤버 6명')).toBeInTheDocument()
  })
})

describe('toneFor', () => {
  it('같은 키는 숫자든 문자열이든 같은 색을 쓴다', () => {
    expect(toneFor(3)).toEqual(toneFor('3'))
  })

  it('번호가 이어지는 대화방은 서로 다른 색을 쓴다', () => {
    expect(new Set([1, 2, 3, 4, 5, 6].map((id) => toneFor(id).tint)).size).toBe(6)
  })
})
