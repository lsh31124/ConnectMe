import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import TabBar from '../components/TabBar'

describe('TabBar', () => {
  it('네 개의 탭을 올바른 경로로 연결한다', () => {
    render(<MemoryRouter><TabBar active="chats" /></MemoryRouter>)

    expect(screen.getByRole('link', { name: 'CHATS' })).toHaveAttribute('href', '/chats')
    expect(screen.getByRole('link', { name: 'FRIENDS' })).toHaveAttribute('href', '/friends')
    expect(screen.getByRole('link', { name: 'HOME' })).toHaveAttribute('href', '/chats')
    expect(screen.getByRole('link', { name: 'MORE' })).toHaveAttribute('href', '/settings')
  })

  it('현재 탭에만 aria-current를 표시한다', () => {
    render(<MemoryRouter><TabBar active="friends" /></MemoryRouter>)

    expect(screen.getByRole('link', { name: 'FRIENDS' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'CHATS' })).not.toHaveAttribute('aria-current')
  })
})
