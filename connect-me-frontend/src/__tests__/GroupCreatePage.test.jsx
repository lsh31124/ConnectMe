import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import GroupCreatePage from '../pages/GroupCreatePage'
import { getFriends } from '../api/friendApi'
import { createGroupRoom } from '../api/chatApi'

vi.mock('../api/friendApi')
vi.mock('../api/chatApi')

const renderPage = () => render(
  <MemoryRouter initialEntries={['/groups/new']}>
    <Routes>
      <Route path="/groups/new" element={<GroupCreatePage />} />
      <Route path="/chats/:roomId" element={<p>만든 방</p>} />
    </Routes>
  </MemoryRouter>
)

beforeEach(() => {
  vi.resetAllMocks()
  getFriends.mockResolvedValue({
    data: [
      { id: 91, userId: 1, name: '김서연', email: 'seoyeon@example.com' },
      { id: 92, userId: 2, name: '박지훈', email: 'jihoon@example.com' },
    ],
  })
})

describe('GroupCreatePage', () => {
  it('이름과 친구를 모두 골라야 만들 수 있다', async () => {
    renderPage()
    const friend = await screen.findByRole('checkbox', { name: /김서연/ })
    const submit = screen.getByRole('button', { name: /그룹 만들기/ })
    expect(submit).toBeDisabled()

    await userEvent.type(screen.getByLabelText('그룹 이름'), '주말 여행')
    expect(submit).toBeDisabled()

    await userEvent.click(friend)
    expect(submit).toBeEnabled()
  })

  it('친구 관계 번호가 아니라 회원 번호로 그룹을 만들고 그 방을 연다', async () => {
    createGroupRoom.mockResolvedValue({ data: { id: 7 } })
    renderPage()
    await userEvent.click(await screen.findByRole('checkbox', { name: /김서연/ }))
    await userEvent.type(screen.getByLabelText('그룹 이름'), ' 주말 여행 ')
    await userEvent.click(screen.getByRole('button', { name: /그룹 만들기/ }))

    expect(createGroupRoom).toHaveBeenCalledWith({ name: '주말 여행', memberIds: [1] })
    expect(await screen.findByText('만든 방')).toBeInTheDocument()
  })

  it('고른 친구는 위쪽에서 뺄 수 있다', async () => {
    renderPage()
    const friend = await screen.findByRole('checkbox', { name: /김서연/ })
    await userEvent.click(friend)
    await userEvent.click(screen.getByRole('button', { name: '김서연 빼기' }))
    expect(friend).not.toBeChecked()
  })

  it('검색해도 이미 고른 친구는 유지된다', async () => {
    renderPage()
    await userEvent.click(await screen.findByRole('checkbox', { name: /김서연/ }))
    await userEvent.type(screen.getByPlaceholderText('친구 검색'), '박지훈')
    expect(screen.queryByRole('checkbox', { name: /김서연/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '김서연 빼기' })).toBeInTheDocument()
  })

  it('만들기에 실패하면 이유를 보여주고 다시 누를 수 있다', async () => {
    createGroupRoom.mockRejectedValue(new Error('회원을 찾을 수 없습니다.'))
    renderPage()
    await userEvent.click(await screen.findByRole('checkbox', { name: /김서연/ }))
    await userEvent.type(screen.getByLabelText('그룹 이름'), '주말 여행')
    await userEvent.click(screen.getByRole('button', { name: /그룹 만들기/ }))
    expect(await screen.findByRole('alert')).toHaveTextContent('회원을 찾을 수 없습니다.')
    await waitFor(() => expect(screen.getByRole('button', { name: /그룹 만들기/ })).toBeEnabled())
  })

  it('친구가 없으면 친구 화면으로 안내한다', async () => {
    getFriends.mockResolvedValue({ data: [] })
    renderPage()
    expect(await screen.findByRole('link', { name: '친구 화면 열기' })).toHaveAttribute('href', '/friends')
  })
})
