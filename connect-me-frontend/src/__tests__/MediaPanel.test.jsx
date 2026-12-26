import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MediaPanel from '../components/MediaPanel'

const file = { id: 5, type: 'FILE', fileUrl: 'https://a.com/n.pdf', fileName: '회의록.pdf', fileSize: 1024, createdAt: '2026-12-24T10:00:00' }

describe('MediaPanel', () => {
  it('주고받은 파일이 없으면 예시라고 밝히고 예시를 보여준다', () => {
    render(<MediaPanel messages={[]} onClose={() => {}} />)
    expect(screen.getByText(/예시/)).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox', { name: /사진/ }).length).toBeGreaterThan(0)
  })

  it('실제 파일이 있으면 예시를 섞지 않는다', () => {
    render(<MediaPanel messages={[file]} onClose={() => {}} />)
    expect(screen.getByText('회의록.pdf')).toBeInTheDocument()
    expect(screen.queryByText(/예시/)).not.toBeInTheDocument()
    expect(screen.queryByRole('checkbox', { name: /사진/ })).not.toBeInTheDocument()
  })

  it('고른 개수를 공유 버튼에 보여준다', async () => {
    render(<MediaPanel messages={[file]} onClose={() => {}} />)
    await userEvent.click(screen.getByRole('checkbox', { name: /회의록/ }))
    expect(screen.getByRole('button', { name: /1개 공유/ })).toBeDisabled()
  })

  it('모두 보기를 누르면 접힌 사진이 펼쳐진다', async () => {
    render(<MediaPanel messages={[]} onClose={() => {}} />)
    const before = screen.getAllByRole('checkbox', { name: /사진/ }).length
    await userEvent.click(screen.getByRole('button', { name: '사진 모두 보기' }))
    expect(screen.getAllByRole('checkbox', { name: /사진/ }).length).toBeGreaterThan(before)
  })

  it('링크 탭은 대화에 나온 주소를 연다', async () => {
    render(<MediaPanel messages={[{ id: 1, type: 'TEXT', content: 'https://example.com/a' }]} onClose={() => {}} />)
    await userEvent.click(screen.getByRole('tab', { name: '링크' }))
    expect(screen.getByRole('link', { name: /example\.com/ })).toHaveAttribute('href', 'https://example.com/a')
  })

  it('Esc와 닫기 버튼으로 닫는다', async () => {
    const onClose = vi.fn()
    render(<MediaPanel messages={[]} onClose={onClose} />)
    await userEvent.keyboard('{Escape}')
    await userEvent.click(screen.getByRole('button', { name: '닫기' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
