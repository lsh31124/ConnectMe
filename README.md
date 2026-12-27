# ConnectMe

Spring Boot 4.0.5 + React 18 기반 실시간 메신저 웹 애플리케이션

## Screenshots

| 대화 | 로그인 |
|---|---|
| <img src="screenshots/app/chat.png" alt="대화 화면" width="420"/> | <img src="screenshots/app/login.png" alt="로그인 화면" width="420"/> |

| 친구 요청 | 모바일 대화 목록 | 모바일 채팅방 |
|---|---|---|
| <img src="screenshots/app/friends.png" alt="친구 요청 화면" width="420"/> | <img src="screenshots/app/mobile-chats.png" alt="모바일 대화 목록" width="180"/> | <img src="screenshots/app/mobile-chat.png" alt="모바일 채팅방" width="180"/> |

| 그룹 만들기 | 그룹 채팅방 |
|---|---|
| <img src="screenshots/app/group-create.png" alt="그룹 만들기 화면" width="420"/> | <img src="screenshots/app/group-chat.png" alt="그룹 채팅방 화면" width="420"/> |

| 미디어·파일 | 모바일 그룹 채팅 목록 |
|---|---|
| <img src="screenshots/app/media-files.png" alt="미디어·파일 화면" width="420"/> | <img src="screenshots/app/mobile-groups.png" alt="모바일 그룹 채팅 목록" width="180"/> |

미디어·파일 화면의 사진과 문서는 예시입니다. 파일 업로드 API가 아직 없어 올리기와 공유는 동작하지 않습니다.

넓은 화면에서는 대화 목록과 내용을 나란히, 좁은 화면에서는 하나씩 보여줍니다.

## Tech Stack

| Layer | Stack |
|---|---|
| Backend | Spring Boot 4.0.5 · Java 21 · Spring Security · JPA/Hibernate · WebSocket(STOMP) |
| Frontend | React 18 · Vite 5 · react-router-dom v6 · Zustand · @stomp/stompjs · CSS Modules |
| Database | H2 인메모리(기본 프로파일) · MySQL 8.0(`local`, `prod` 프로파일) |
| Auth | JWT (Access 1시간 + Refresh 7일) · BCrypt |
| API 문서 | springdoc-openapi (Swagger UI) |
| Test | JUnit 5 · Mockito · Vitest · Testing Library |
| Infra | Docker Compose · Gradle 멀티모듈 · GitHub Actions CI |

> Redis 7은 Docker Compose에만 들어 있고, 아직 애플리케이션에서는 사용하지 않습니다. Refresh Token은 DB에 저장합니다.

## Module Structure

```
ConnectMe/
├── connect-me-api/        # 메인 앱 — Controller, Service (포트 8080)
├── connect-me-domain/     # 엔티티, Repository
├── connect-me-common/     # 공통 예외처리, 유틸리티
└── connect-me-frontend/   # React SPA (포트 3000)
```

## Getting Started

### Prerequisites

- Java 21
- Node.js 20 (CI 기준)
- Docker & Docker Compose (MySQL로 실행할 때만)

macOS/Linux에서 `./gradlew` 실행 권한 오류가 나면 먼저 `chmod +x gradlew`를 실행하세요.

### 1. 백엔드 실행

**H2로 빠르게 실행**: 설치할 것이 없고, 서버를 끄면 데이터가 사라집니다.

```bash
./gradlew :connect-me-api:bootRun
```

**MySQL로 실행**: 데이터를 유지하려면 `local` 프로파일을 지정합니다. MySQL은 `localhost:3307`로 열립니다.

```bash
docker compose up -d
./gradlew :connect-me-api:bootRun --args='--spring.profiles.active=local'
```

### 2. 프론트엔드 실행

```bash
cd connect-me-frontend
npm install
npm run dev
```

`http://localhost:3000`으로 접속합니다. 개발 서버는 `/auth`, `/users`, `/friends`, `/chat-rooms`, `/messages` 요청을 백엔드(`localhost:8080`)로 프록시하고, WebSocket은 `ws://localhost:8080/ws`에 직접 연결합니다.

### 3. API 문서

백엔드를 켠 뒤 Swagger UI(`http://localhost:8080/swagger-ui.html`)에서 확인합니다. `prod` 프로파일에서는 꺼집니다.

### 4. 테스트

```bash
./gradlew test                          # 백엔드
cd connect-me-frontend && npm test      # 프론트엔드
```

`develop`, `main`으로 PR을 올리면 GitHub Actions가 두 테스트와 프론트엔드 빌드를 실행합니다.

### 환경 변수

| 이름 | 필요한 경우 | 설명 |
|---|---|---|
| `JWT_SECRET` | 배포 시 필수 | Base64로 인코딩한 서명 키. 없으면 저장소에 공개된 개발용 기본값을 쓰므로 배포 환경에서는 반드시 지정 |
| `DB_URL` · `DB_USERNAME` · `DB_PASSWORD` | `prod` | MySQL 접속 정보 |
| `WEBSOCKET_ALLOWED_ORIGINS` | `prod` | WebSocket 연결을 허용할 출처 |

`.env` 파일은 커밋하지 않습니다.

## API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | /auth/register | 회원가입 | ❌ |
| POST | /auth/login | 로그인 | ❌ |
| POST | /auth/refresh | 토큰 갱신 | ❌ |
| POST | /auth/logout | 로그아웃 (본문의 Refresh Token 폐기) | ❌ |
| GET | /users/me | 내 프로필 조회 | ✅ |
| PATCH | /users/me | 내 프로필 수정 | ✅ |
| DELETE | /users/me | 회원 탈퇴 (soft delete) | ✅ |
| GET | /users?query= | 이메일·전화번호로 회원 검색 | ✅ |
| GET | /friends | 친구 목록 | ✅ |
| GET | /friends/requests | 받은 친구 요청 목록 | ✅ |
| POST | /friends/request/{targetId} | 친구 요청 | ✅ |
| PATCH | /friends/{friendId}/accept | 친구 수락 | ✅ |
| PATCH | /friends/{friendId}/reject | 친구 거절 | ✅ |
| PATCH | /friends/{friendId}/block | 친구 차단 | ✅ |
| DELETE | /friends/{friendId} | 친구 삭제 | ✅ |
| POST | /chat-rooms/direct | 1:1 채팅방 생성 (이미 있으면 기존 방 반환) | ✅ |
| POST | /chat-rooms/group | 그룹 채팅방 생성 | ✅ |
| GET | /chat-rooms | 내 채팅방 목록 | ✅ |
| GET | /chat-rooms/{roomId} | 채팅방 상세 | ✅ |
| PATCH | /chat-rooms/{roomId} | 채팅방 이름 수정 (OWNER) | ✅ |
| POST | /chat-rooms/{roomId}/members | 멤버 초대 | ✅ |
| DELETE | /chat-rooms/{roomId}/members/me | 채팅방 나가기 | ✅ |
| DELETE | /chat-rooms/{roomId}/members/{targetUserId} | 멤버 강퇴 (OWNER) | ✅ |
| GET | /chat-rooms/{roomId}/messages | 메시지 히스토리 (커서 페이징: `cursorId`, `size`) | ✅ |
| PATCH | /chat-rooms/{roomId}/pin | 메시지 고정 | ✅ |
| DELETE | /messages/{messageId} | 내 메시지 삭제 (soft delete) | ✅ |

### WebSocket (STOMP)

| 구분 | 경로 | 설명 |
|---|---|---|
| CONNECT | /ws | `Authorization: Bearer {accessToken}` 헤더 필요 |
| SEND | /pub/chat/{roomId} | 메시지 전송 |
| SUBSCRIBE | /sub/chat/{roomId} | 메시지 수신 |

## Response Format

본문이 있는 REST 응답은 같은 형식을 씁니다. 에러일 때는 `code`에 에러 코드가 들어가고 `data`는 `null`입니다.

```json
{
  "code": "SUCCESS",
  "message": "OK",
  "data": {}
}
```

## Implementation Status

| Phase | Domain | Status |
|-------|--------|--------|
| 1 | 회원 · 인증 (JWT · BCrypt · Refresh Token) | ✅ (소셜 로그인 ⬜) |
| 2 | 친구 (요청/수락/거절/차단/삭제) | ✅ |
| 3 | 채팅방 (1:1 · 그룹) | ✅ |
| 4 | 메시지 · WebSocket | 🚧 텍스트 대화 완료, 이미지·파일 업로드 남음 |
| 5 | 알림 (Notification) | ⬜ |
| 6 | 인프라 | 🚧 MySQL · Docker Compose · CI 완료, Redis 연동 · 배포 자동화 남음 |

API는 있지만 아직 화면이 없는 기능: 회원 탈퇴, 친구 요청 보내기·차단·삭제, 그룹 채팅방 이름 수정·나가기, 멤버 초대·강퇴, 메시지 삭제·고정.

세부 항목은 [TODO.md](TODO.md)에 있습니다.

## Branch Strategy

Git Flow를 따릅니다.

| 브랜치 | 역할 | 분기 | 병합 |
|---|---|---|---|
| `main` | 프로덕션. 출시마다 `v1.1.0` 형식의 태그를 남깁니다. | | |
| `develop` | 다음 출시를 위한 개발 통합 | | |
| `feature/*` | 기능 개발 | `develop` | `develop` |
| `release/*` | 출시 준비 (버전 변경, 마지막 수정) | `develop` | `main`과 `develop` |
| `hotfix/*` | 프로덕션 긴급 수정 | `main` | `main`과 `develop` |

모든 병합은 PR로 합니다. `feature/*`나 `develop`을 `main`에 직접 병합하지 않고, 병합이 끝난 `feature/*` 브랜치는 삭제합니다.

## Docs

- [DB Schema](docs/db-schema.md)
- [Architecture](docs/architecture.md)
- [TODO](TODO.md)