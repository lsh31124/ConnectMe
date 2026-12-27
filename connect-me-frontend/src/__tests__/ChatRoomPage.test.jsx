import { describe, it, expect, vi, beforeEach } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ChatRoomPage from '../pages/ChatRoomPage'
import { getChatRoomDetail } from '../api/chatApi'
import { getMessages } from '../api/messageApi'
import { getFriends } from '../api/friendApi'

const mockNavigate = vi.fn()
const mockPublish = vi.fn()
const mockActivate = vi.fn()
const mockDeactivate = vi.fn()
let capturedOnConnect = null
let capturedOnClose = null

vi.mock('@stomp/stompjs', () => {
  const ClientMock = vi.fn().mockImplementation(({ onConnect, onWebSocketClose }) => {
    capturedOnConnect = onConnect
    capturedOnClose = onWebSocketClose
    return {
      activate: mockActivate,
      deactivate: mockDeactivate,
      publish: mockPublish,
      subscribe: vi.fn(),
    }
  })
  return { Client: ClientMock }
})

vi.mock('../api/chatApi', () => ({ getChatRoomDetail: vi.fn() }))
vi.mock('../api/messageApi', () => ({ getMessages: vi.fn() }))
vi.mock('../api/friendApi', () => ({ getFriends: vi.fn() }))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate, useParams: () => ({ roomId: '1' }) }
})

vi.mock('../store/useAuthStore', () => {
  const mockStore = (selector) => selector({ accessToken: 'mock.token.value', isAuthenticated: true })
  mockStore.getState = () => ({ accessToken: 'mock.token.value', isAuthenticated: true })
  mockStore.setState = vi.fn()
  mockStore.subscribe = vi.fn()
  return { default: mockStore }
})

beforeEach(() => {
  mockNavigate.mockClear()
  mockPublish.mockClear()
  mockActivate.mockClear()
  mockDeactivate.mockClear()
  capturedOnConnect = null
  getChatRoomDetail.mockReset()
  getMessages.mockReset()
  getFriends.mockReset()
  getFriends.mockResolvedValue({ data: [] })
  getChatRoomDetail.mockResolvedValue({ data: { id: 1, name: '테스트 채팅방', type: 'DIRECT' } })
  getMessages.mockResolvedValue({ data: { messages: [], nextCursor: null } })
})

describe('ChatRoomPage', () => {
  it('헤더와 입력창을 렌더링한다', async () => {
    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)

    expect(screen.getByPlaceholderText('메시지 쓰기')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '전송' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '뒤로' })).toBeInTheDocument()
  })

  it('채팅방 정보 로드 후 방 이름이 표시된다', async () => {
    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByText('테스트 채팅방')).toBeInTheDocument()
    })
  })

  it('메시지 히스토리를 로드하여 표시한다', async () => {
    getMessages.mockResolvedValue({
      data: {
        messages: [
          { id: 1, senderId: 99, content: '안녕하세요!', createdAt: '2024-01-01T10:30:00', deleted: false },
          { id: 2, senderId: 100, content: '반갑습니다!', createdAt: '2024-01-01T10:31:00', deleted: false },
        ],
        nextCursor: null,
      },
    })

    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByText('안녕하세요!')).toBeInTheDocument()
      expect(screen.getByText('반갑습니다!')).toBeInTheDocument()
    })
  })

  it('빈 메시지 전송 시 publish를 호출하지 않는다', async () => {
    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByPlaceholderText('메시지 쓰기')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: '전송' }))

    expect(mockPublish).not.toHaveBeenCalled()
  })

  it('메시지 입력 후 전송 버튼 클릭 시 입력창이 초기화된다', async () => {
    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByPlaceholderText('메시지 쓰기')).toBeInTheDocument()
    })

    const input = screen.getByPlaceholderText('메시지 쓰기')
    fireEvent.change(input, { target: { value: '테스트 메시지' } })
    expect(input.value).toBe('테스트 메시지')

    fireEvent.click(screen.getByRole('button', { name: '전송' }))

    await waitFor(() => {
      expect(input.value).toBe('')
    })
  })

  it('같은 사람이 같은 분에 연달아 보낸 메시지는 마지막에만 시간을 표시한다', async () => {
    getMessages.mockResolvedValue({
      data: {
        // API는 최신순으로 내려준다
        messages: [
          { id: 4, senderId: 100, content: '넷', createdAt: '2024-01-01T10:31:20', deleted: false },
          { id: 3, senderId: 99, content: '셋', createdAt: '2024-01-01T10:31:00', deleted: false },
          { id: 2, senderId: 99, content: '둘', createdAt: '2024-01-01T10:30:40', deleted: false },
          { id: 1, senderId: 99, content: '하나', createdAt: '2024-01-01T10:30:00', deleted: false },
        ],
        nextCursor: null,
      },
    })

    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)

    await waitFor(() => expect(screen.getByText('하나')).toBeInTheDocument())

    expect(screen.getAllByText(/10:30/)).toHaveLength(1)
    expect(screen.getAllByText(/10:31/)).toHaveLength(2)
  })

  it('그룹 대화방에서는 친구의 이름을 메시지 위에 표시한다', async () => {
    getChatRoomDetail.mockResolvedValue({
      data: { id: 1, name: '디자인팀', type: 'GROUP', members: [{ userId: 98 }, { userId: 99 }, { userId: 100 }] },
    })
    getFriends.mockResolvedValue({ data: [{ id: 5, userId: 99, name: '김서연' }] })
    getMessages.mockResolvedValue({
      data: {
        messages: [
          { id: 2, senderId: 98, content: '둘', createdAt: '2024-01-01T10:31:00', deleted: false },
          { id: 1, senderId: 99, content: '하나', createdAt: '2024-01-01T10:30:00', deleted: false },
        ],
        nextCursor: null,
      },
    })

    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)

    expect(await screen.findByText('김서연')).toBeInTheDocument()
    expect(screen.getByText('멤버')).toBeInTheDocument()
    expect(screen.getByText('연결 중...')).toBeInTheDocument()

    act(() => capturedOnConnect())
    expect(screen.getByText('멤버 3명')).toBeInTheDocument()

    act(() => capturedOnClose())
    expect(screen.getByText('연결 중...')).toBeInTheDocument()
  })

  it('고정된 메시지가 불러온 대화에 있으면 위쪽에 표시한다', async () => {
    getChatRoomDetail.mockResolvedValue({
      data: { id: 1, name: '김서연', type: 'DIRECT', pinnedMessageId: 7 },
    })
    getMessages.mockResolvedValue({
      data: {
        messages: [{ id: 7, senderId: 99, content: '내일 10시 미팅', createdAt: '2024-01-01T10:30:00', deleted: false }],
        nextCursor: null,
      },
    })

    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)

    expect(await screen.findByText('고정된 메시지')).toBeInTheDocument()
    expect(screen.getAllByText('내일 10시 미팅')).toHaveLength(2)
  })

  it('더보기에서 고른 탭으로 미디어·파일을 연다', async () => {
    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)
    await screen.findByText('테스트 채팅방')

    fireEvent.click(screen.getByRole('button', { name: '더보기' }))
    fireEvent.click(screen.getByRole('button', { name: '링크' }))

    expect(screen.getByRole('tab', { name: '링크' })).toHaveAttribute('aria-selected', 'true')
  })

  it('이모지를 고르면 입력창에 들어간다', async () => {
    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)
    await screen.findByText('테스트 채팅방')

    const input = screen.getByPlaceholderText('메시지 쓰기')
    fireEvent.change(input, { target: { value: '좋아요' } })
    fireEvent.click(screen.getByRole('button', { name: '이모지' }))
    fireEvent.click(screen.getByRole('button', { name: '👍' }))

    expect(input.value).toBe('좋아요👍')
  })

  it('이모지를 열면 더보기 메뉴는 닫힌다', async () => {
    render(<MemoryRouter><ChatRoomPage /></MemoryRouter>)
    await screen.findByText('테스트 채팅방')

    fireEvent.click(screen.getByRole('button', { name: '더보기' }))
    fireEvent.click(screen.getByRole('button', { name: '이모지' }))

    expect(screen.queryByRole('button', { name: '링크' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: '👍' })).toBeInTheDocument()
  })
})
