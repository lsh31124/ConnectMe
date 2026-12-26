const BACKEND = 'http://localhost:8080'

/** /friends는 화면 주소이자 API 주소라서, 브라우저가 페이지를 여는 요청은 React 앱으로 돌린다. */
function serveAppForPageLoad(req) {
  if (req.headers.accept?.includes('text/html')) return '/index.html'
}

export default {
  '/auth':       BACKEND,
  '/users':      BACKEND,
  '/chat-rooms': BACKEND,
  '/friends':    { target: BACKEND, bypass: serveAppForPageLoad },
  '/messages':   BACKEND,
}
