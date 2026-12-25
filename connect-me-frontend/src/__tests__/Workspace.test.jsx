import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Workspace, { EmptyPane } from '../components/Workspace'
import * as chatApi from '../api/chatApi'
import * as userApi from '../api/userApi'

vi.mock('../api/chatApi')
vi.mock('../api/userApi')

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
  userApi.getMyProfile.mockResolvedValue({ data: { name: '정하늘', statusMessage: '회의 중' } })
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

  it('사이드바 아래에 내 이름과 상태메시지를 보여준다', async () => {
    renderAt('/chats')
    expect(await screen.findByText('정하늘')).toBeInTheDocument()
    expect(screen.getByText('회의 중')).toBeInTheDocument()
  })
})
