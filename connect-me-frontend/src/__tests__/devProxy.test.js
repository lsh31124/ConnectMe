import { describe, it, expect } from 'vitest'
import proxy from '../../devProxy.js'

const request = (method, accept) => ({ method, headers: { accept } })

describe('개발 서버 프록시', () => {
  it('브라우저가 /friends 화면을 열거나 새로고침하면 React 앱을 준다', () => {
    const result = proxy['/friends'].bypass?.(request('GET', 'text/html,application/xhtml+xml,*/*;q=0.8'))
    expect(result).toBe('/index.html')
  })

  it('fetch로 부르는 /friends API는 백엔드로 보낸다', () => {
    expect(proxy['/friends'].target).toBe('http://localhost:8080')
    expect(proxy['/friends'].bypass(request('GET', '*/*'))).toBeUndefined()
    expect(proxy['/friends'].bypass(request('PATCH', '*/*'))).toBeUndefined()
  })

  it('메시지 삭제 API도 백엔드로 보낸다', () => {
    expect(proxy['/messages']).toBe('http://localhost:8080')
  })
})
