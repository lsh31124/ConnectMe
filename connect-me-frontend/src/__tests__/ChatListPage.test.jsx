import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ChatListPage from '../pages/ChatListPage'
import * as chatApi from '../api/chatApi'
import useAuthStore from '../store/useAuthStore'

vi.mock('../api/chatApi')

const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return { ...actual, useNavigate: () => mockNavigate }
})

const mockChatRooms = [
  {
    id: 1,
    name: 'Sarah Wilson',
    lastMessage: 'Typing...',
    lastMessageTime: '12:45 PM',
    unreadCount: 3,
    profileImage: null,
  },
  {
    id: 2,
    name: 'Design Team',
    lastMessage: 'The latest mocks look great!...',
    lastMessageTime: '9:12 AM',
    unreadCount: 0,
    profileImage: null,
  },
  {
    id: 3,
    name: 'Alex Johnson',
    lastMessage: 'Hey, are we still meeting for...',
    lastMessageTime: 'Yesterday',
    unreadCount: 1,
    profileImage: null,
  },
]

beforeEach(() => {
  useAuthStore.setState({ accessToken: null, refreshToken: null, isAuthenticated: false })
  vi.resetAllMocks()
  mockNavigate.mockClear()
})

describe('ChatListPage', () => {
  it('헤더 타이틀과 검색 입력을 렌더링한다', async () => {
    chatApi.getChatRooms.mockResolvedValue({ data: [] })

    render(<MemoryRouter><ChatListPage /></MemoryRouter>)

    expect(screen.getByRole('heading', { name: 'Connect Me' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('대화방 이름 검색')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.queryByText(/로딩 중/i)).not.toBeInTheDocument()
    })
  })

  it('로딩 중에는 로딩 표시를 보여준다', () => {
    chatApi.getChatRooms.mockReturnValue(new Promise(() => {}))

    render(<MemoryRouter><ChatListPage /></MemoryRouter>)

    expect(screen.getByText(/로딩 중/i)).toBeInTheDocument()
  })

  it('데이터 로드 후 채팅방 목록을 렌더링한다', async () => {
    chatApi.getChatRooms.mockResolvedValue({ data: mockChatRooms })

    render(<MemoryRouter><ChatListPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByText('Sarah Wilson')).toBeInTheDocument()
      expect(screen.getByText('Design Team')).toBeInTheDocument()
      expect(screen.getByText('Alex Johnson')).toBeInTheDocument()
    })
  })

  it('마지막 메시지 미리보기와 시간을 표시한다', async () => {
    chatApi.getChatRooms.mockResolvedValue({ data: mockChatRooms })

    render(<MemoryRouter><ChatListPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByText('Typing...')).toBeInTheDocument()
      expect(screen.getByText('12:45 PM')).toBeInTheDocument()
    })
  })

  it('읽지 않은 메시지 뱃지를 표시한다', async () => {
    chatApi.getChatRooms.mockResolvedValue({ data: mockChatRooms })

    render(<MemoryRouter><ChatListPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByText('3')).toBeInTheDocument()
      expect(screen.getByText('1')).toBeInTheDocument()
    })
  })

  it('빈 목록일 때 안내 메시지를 표시한다', async () => {
    chatApi.getChatRooms.mockResolvedValue({ data: [] })

    render(<MemoryRouter><ChatListPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByText(/아직 채팅방이 없습니다/i)).toBeInTheDocument()
    })
  })

  it('API 오류 시 에러 메시지를 표시한다', async () => {
    chatApi.getChatRooms.mockRejectedValue(new Error('서버 오류가 발생했습니다.'))

    render(<MemoryRouter><ChatListPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByText(/서버 오류가 발생했습니다/i)).toBeInTheDocument()
    })
  })

  it('검색어 입력 시 목록을 필터링한다', async () => {
    chatApi.getChatRooms.mockResolvedValue({ data: mockChatRooms })

    render(<MemoryRouter><ChatListPage /></MemoryRouter>)

    await waitFor(() => {
      expect(screen.getByText('Sarah Wilson')).toBeInTheDocument()
    })

    fireEvent.change(screen.getByPlaceholderText('대화방 이름 검색'), {
      target: { value: 'Design' },
    })

    await waitFor(() => {
      expect(screen.getByText('Design Team')).toBeInTheDocument()
      expect(screen.queryByText('Sarah Wilson')).not.toBeInTheDocument()
      expect(screen.queryByText('Alex Johnson')).not.toBeInTheDocument()
    })
  })

  it('마지막 메시지가 없으면 대화방 종류를 보여준다', async () => {
    chatApi.getChatRooms.mockResolvedValue({
      data: [
        { id: 1, name: '김서연', type: 'DIRECT', memberCount: 2 },
        { id: 2, name: '디자인팀', type: 'GROUP', memberCount: 6 },
      ],
    })

    render(<MemoryRouter><ChatListPage /></MemoryRouter>)

    expect(await screen.findByText('1:1 대화')).toBeInTheDocument()
    expect(screen.getByText('멤버 6명')).toBeInTheDocument()
  })

  describe('그룹 보기', () => {
    const rooms = [
      { id: 1, name: '김서연', type: 'DIRECT', memberCount: 2 },
      { id: 2, name: '디자인팀', type: 'GROUP', memberCount: 6 },
      { id: 3, name: '주말 여행', type: 'GROUP', memberCount: 3 },
    ]

    beforeEach(() => {
      localStorage.clear()
      chatApi.getChatRooms.mockResolvedValue({ data: rooms })
    })

    const openGroups = async () => {
      render(<MemoryRouter><ChatListPage /></MemoryRouter>)
      await screen.findByText('김서연')
      fireEvent.click(screen.getByRole('button', { name: '그룹' }))
    }

    it('그룹만 멤버 수와 함께 보여준다', async () => {
      await openGroups()
      expect(screen.queryByText('김서연')).not.toBeInTheDocument()
      expect(screen.getByText('멤버 6명')).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: /그룹 채팅/ })).toHaveTextContent('2')
    })

    it('고정한 그룹은 위쪽에 모이고 다시 열어도 남는다', async () => {
      await openGroups()
      fireEvent.click(screen.getByRole('button', { name: '디자인팀 고정' }))
      expect(screen.getAllByRole('link', { name: /디자인팀/ })).toHaveLength(2)
      expect(JSON.parse(localStorage.getItem('pinnedRooms'))).toEqual([2])

      fireEvent.click(screen.getByRole('button', { name: '디자인팀 고정 해제' }))
      expect(screen.getAllByRole('link', { name: /디자인팀/ })).toHaveLength(1)
    })

    it('그룹 만들기로 가는 링크가 있다', async () => {
      await openGroups()
      expect(screen.getByRole('link', { name: '그룹 만들기' })).toHaveAttribute('href', '/groups/new')
    })
  })
})
