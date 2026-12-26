import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TabBar from '../components/TabBar'

const renderAt = (path) => render(
  <MemoryRouter initialEntries={[path]}><TabBar /></MemoryRouter>
)

describe('TabBar', () => {
  it('네 개의 탭을 올바른 경로로 연결한다', () => {
    renderAt('/chats')

    expect(screen.getByRole('link', { name: '대화' })).toHaveAttribute('href', '/chats')
    expect(screen.getByRole('link', { name: '친구' })).toHaveAttribute('href', '/friends')
    expect(screen.getByRole('link', { name: '프로필' })).toHaveAttribute('href', '/profile')
    expect(screen.getByRole('link', { name: '설정' })).toHaveAttribute('href', '/settings')
  })

  it('현재 경로의 탭에만 aria-current를 표시한다', () => {
    renderAt('/friends')

    expect(screen.getByRole('link', { name: '친구' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: '대화' })).not.toHaveAttribute('aria-current')
  })
})
