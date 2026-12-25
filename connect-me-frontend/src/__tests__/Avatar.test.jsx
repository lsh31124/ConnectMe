import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Avatar from '../components/Avatar'

describe('Avatar', () => {
  it('이름의 첫 글자를 대문자로 표시한다', () => {
    render(<Avatar name="alex" />)
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('이름이 없으면 ?를 표시한다', () => {
    render(<Avatar />)
    expect(screen.getByText('?')).toBeInTheDocument()
  })

  it('이미지가 있으면 이미지를 표시한다', () => {
    render(<Avatar name="김서연" src="/a.png" />)
    expect(screen.getByRole('img', { name: '김서연' })).toHaveAttribute('src', '/a.png')
    expect(screen.queryByText('김')).not.toBeInTheDocument()
  })

  it('같은 이름은 항상 같은 색을 쓴다', () => {
    const { container } = render(<><Avatar name="김서연" /><Avatar name="김서연" /></>)
    const [a, b] = container.children
    expect(a.className).toBe(b.className)
  })
})
