# DealLive 개발 일정 및 MVP 구현 가이드

## 📋 프로젝트 개요
- **프로젝트명**: DealLive - 라이브 커머스 플랫폼
- **기술 스택**: Next.js (Frontend), NestJS (Backend), PostgreSQL, Socket.io, Prisma
- **현재 상태**: MVP 기본 기능 구현 완료, 추가 기능 개발 중

## 🎯 현재 구현 상태 (2024년 기준)

### ✅ 완료된 기능
- 사용자 인증 시스템 (JWT 기반)
- 상품 관리 시스템 (CRUD)
- 라이브 세션 관리
- 실시간 채팅 (Socket.io)
- 주문 및 결제 시스템 (기본 구조)
- 웹소켓 기반 실시간 통신
- 데이터베이스 스키마 (Prisma)

### 🚧 진행 중인 기능
- 라이브 스트리밍 최적화
- 결제 시스템 고도화
- 관리자 대시보드
- 모바일 반응형 UI

### ❌ 미구현 기능
- 실제 비디오 스트리밍 (WebRTC)
- 푸시 알림 시스템
- 고급 분석 및 통계
- 소셜 로그인 연동

## 🚨 개발 환경에서 더미 데이터로 대체할 것들

### 1. 인증/회원가입
```javascript
// ❌ 실제 SMS 인증, DB 저장
// ✅ 하드코딩된 사용자
const DUMMY_USERS = {
  merchant: {
    id: 1,
    name: "김사장",
    store: "동네마트",
    phone: "010-1234-5678"
  },
  customer: {
    id: 2,
    name: "이고객",
    phone: "010-8765-4321"
  }
};

// 로그인은 그냥 버튼 클릭으로
const handleLogin = (userType) => {
  localStorage.setItem('user', JSON.stringify(DUMMY_USERS[userType]));
  navigate(userType === 'merchant' ? '/merchant' : '/customer');
};
```

### 2. 결제 시스템
```javascript
// ❌ 토스페이먼츠, 실제 결제
// ✅ 가짜 결제 성공 애니메이션
const handlePayment = async () => {
  setLoading(true);
  // 2초 후 자동 성공
  await new Promise(resolve => setTimeout(resolve, 2000));
  setLoading(false);
  alert("결제가 완료되었습니다!");
  navigate('/order-complete');
};
```

### 3. 위치 기반 서비스
```javascript
// ❌ 실제 GPS, 거리 계산
// ✅ 하드코딩된 가게 목록
const DUMMY_STORES = [
  { id: 1, name: "동네마트", distance: "100m", live: true },
  { id: 2, name: "청과물가게", distance: "200m", live: false },
  { id: 3, name: "정육점", distance: "150m", live: true }
];
```

### 4. 라이브 스트리밍
```javascript
// ❌ MediaSoup, WebRTC 서버
// ✅ 로컬 웹캠 직접 연결
const startStream = async () => {
  const stream = await navigator.mediaDevices.getUserMedia({ 
    video: true, 
    audio: true 
  });
  videoRef.current.srcObject = stream;
  
  // Socket.io로 "라이브 시작" 이벤트만 전송
  socket.emit('live-started', { storeId: 1 });
};
```

## 📅 개발 로드맵 및 우선순위

### Phase 1: 핵심 기능 완성 (현재 단계)
**목표**: 기본적인 라이브 커머스 플랫폼 완성
**기간**: 2-3주

#### 우선순위 1 (High)
- [ ] 실제 비디오 스트리밍 구현 (WebRTC/MediaSoup)
- [ ] 결제 시스템 완성 (토스페이먼츠 연동)
- [ ] 모바일 반응형 UI 개선
- [ ] 에러 처리 및 로깅 시스템

#### 우선순위 2 (Medium)
- [ ] 푸시 알림 시스템
- [ ] 이메일 알림 기능
- [ ] 상품 이미지 업로드 최적화
- [ ] 검색 및 필터링 기능

#### 우선순위 3 (Low)
- [ ] 소셜 로그인 (구글, 카카오)
- [ ] 고급 분석 대시보드
- [ ] 다국어 지원
- [ ] SEO 최적화

### Phase 2: 확장 기능 개발
**목표**: 사용자 경험 향상 및 비즈니스 로직 고도화
**기간**: 3-4주

#### 주요 기능
- [ ] 라이브 스케줄링 시스템
- [ ] 쿠폰 및 할인 시스템
- [ ] 리뷰 및 평점 시스템
- [ ] 위시리스트 기능
- [ ] 고객 지원 채팅봇

### Phase 3: 운영 및 최적화
**목표**: 서비스 안정화 및 성능 최적화
**기간**: 2-3주

#### 주요 작업
- [ ] 성능 모니터링 및 최적화
- [ ] 보안 강화
- [ ] 백업 및 복구 시스템
- [ ] CI/CD 파이프라인 구축
- [ ] 부하 테스트 및 스케일링

## 🛠️ 현재 프로젝트 구조

### 백엔드 (NestJS)
```
backend/
├── src/
│   ├── auth/           # 인증 모듈
│   ├── users/          # 사용자 관리
│   ├── products/       # 상품 관리
│   ├── orders/         # 주문 관리
│   ├── payments/       # 결제 처리
│   ├── live-sessions/  # 라이브 세션
│   └── websocket/      # 실시간 통신
├── prisma/            # 데이터베이스 스키마
└── package.json
```

### 프론트엔드 (Next.js)
```
frontend/
├── src/
│   ├── app/
│   │   ├── customer/   # 고객 앱
│   │   ├── merchant/   # 상인 앱
│   │   └── admin/      # 관리자 (미구현)
│   ├── components/     # 공통 컴포넌트
│   ├── contexts/       # React Context
│   └── lib/           # 유틸리티
└── package.json
```

## 🚀 개발 환경 설정

### 백엔드 실행
```bash
cd backend
npm install
npm run start:dev  # 개발 모드로 실행
```

### 프론트엔드 실행
```bash
cd frontend
npm install
npm run dev  # Next.js 개발 서버 실행
```

### 데이터베이스 설정
```bash
cd backend
npx prisma generate  # Prisma 클라이언트 생성
npx prisma db push   # 스키마를 데이터베이스에 적용
npx prisma studio    # 데이터베이스 GUI 도구
```

## 📊 현재 구현된 API 엔드포인트

### 인증 API
- `POST /auth/register` - 사용자 등록
- `POST /auth/login` - 로그인
- `POST /auth/refresh` - 토큰 갱신

### 사용자 API
- `GET /users/profile` - 프로필 조회
- `PUT /users/profile` - 프로필 수정

### 상품 API
- `GET /products` - 상품 목록 조회
- `POST /products` - 상품 생성 (상인만)
- `PUT /products/:id` - 상품 수정
- `DELETE /products/:id` - 상품 삭제

### 라이브 세션 API
- `POST /live-sessions` - 라이브 세션 생성
- `GET /live-sessions/active` - 활성 세션 조회
- `PUT /live-sessions/:id/status` - 세션 상태 변경

### 주문 API
- `POST /orders` - 주문 생성
- `GET /orders` - 주문 목록 조회
- `GET /orders/:id` - 주문 상세 조회

### 결제 API
- `POST /payments/process` - 결제 처리
- `GET /payments/status/:id` - 결제 상태 조회

## 🔧 개발 도구 및 유틸리티

### 코드 품질
```bash
# ESLint 실행
npm run lint

# Prettier 포맷팅
npm run format

# 타입 체크
npm run type-check
```

### 테스트
```bash
# 단위 테스트
npm run test

# E2E 테스트
npm run test:e2e

# 테스트 커버리지
  npm run test:cov
  ```

## 🌐 WebSocket 이벤트

### 클라이언트 → 서버
- `join_live_session` - 라이브 세션 참여
- `leave_live_session` - 라이브 세션 나가기
- `send_chat_message` - 채팅 메시지 전송
- `product_interest` - 상품 관심 표시
- `live_session_status` - 라이브 세션 상태 변경
- `order_created` - 주문 생성 알림
- `order_status_changed` - 주문 상태 변경

### 서버 → 클라이언트
- `live_session_started` - 라이브 세션 시작 알림
- `live_session_ended` - 라이브 세션 종료 알림
- `new_chat_message` - 새 채팅 메시지
- `viewer_count_update` - 시청자 수 업데이트
- `product_update` - 상품 정보 업데이트
- `order_status_update` - 주문 상태 업데이트

## 📱 현재 구현된 페이지

### 고객 앱
- `/customer` - 메인 대시보드
- `/customer/live` - 라이브 시청
- `/customer/products` - 상품 목록
- `/customer/orders` - 주문 내역
- `/customer/profile` - 프로필 관리

### 상인 앱
- `/merchant` - 상인 대시보드
- `/merchant/live` - 라이브 방송 관리
- `/merchant/products` - 상품 관리
- `/merchant/orders` - 주문 관리
- `/merchant/profile` - 프로필 관리

## 🔐 보안 및 인증

### JWT 토큰 구조
```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "userType": "CUSTOMER|MERCHANT",
  "iat": 1234567890,
  "exp": 1234567890
}
```

### 권한 레벨
- **CUSTOMER**: 상품 조회, 주문, 라이브 시청
- **MERCHANT**: 상품 관리, 라이브 방송, 주문 관리
- **ADMIN**: 전체 시스템 관리 (미구현)

## 🚀 배포 가이드

### 개발 환경
```bash
# 백엔드 실행
cd backend && npm run start:dev

# 프론트엔드 실행
cd frontend && npm run dev
```

### 프로덕션 빌드
```bash
# 백엔드 빌드
cd backend && npm run build

# 프론트엔드 빌드
cd frontend && npm run build
```

## 🐛 알려진 이슈 및 해결 방안

### 현재 이슈
1. **실시간 비디오 스트리밍 미구현**
   - 해결 방안: WebRTC 또는 MediaSoup 도입 필요

2. **모바일 반응형 UI 부족**
   - 해결 방안: Tailwind CSS 반응형 클래스 적용

3. **에러 처리 부족**
   - 해결 방안: 전역 에러 핸들러 및 사용자 친화적 에러 메시지

### 성능 최적화 필요 영역
- 이미지 최적화 (Next.js Image 컴포넌트 활용)
- 데이터베이스 쿼리 최적화
- 캐싱 전략 수립
- 번들 크기 최적화

## 📈 향후 개발 계획

### 단기 목표 (1-2주)
- [ ] 실시간 비디오 스트리밍 구현
- [ ] 결제 시스템 완성
- [ ] 모바일 UI 개선
- [ ] 에러 처리 강화

### 중기 목표 (1-2개월)
- [ ] 푸시 알림 시스템
- [ ] 고급 분석 대시보드
- [ ] 소셜 로그인 연동
- [ ] 성능 최적화

### 장기 목표 (3-6개월)
 - [ ] 다국어 지원
 - [ ] AI 기반 상품 추천
 - [ ] 마케팅 자동화
 - [ ] 확장성 개선

## 💻 개발 환경 요구사항

### 시스템 요구사항
- **Node.js**: 18.0.0 이상
- **npm**: 8.0.0 이상
- **PostgreSQL**: 14.0 이상
- **Git**: 최신 버전

### 권장 개발 도구
- **IDE**: Visual Studio Code, WebStorm
- **API 테스트**: Postman, Insomnia
- **데이터베이스 GUI**: pgAdmin, DBeaver
- **버전 관리**: Git, GitHub Desktop

## 📚 참고 문서

### 기술 문서
- [Next.js 공식 문서](https://nextjs.org/docs)
- [NestJS 공식 문서](https://docs.nestjs.com)
- [Prisma 공식 문서](https://www.prisma.io/docs)
- [Socket.io 공식 문서](https://socket.io/docs)

### 프로젝트 문서
- `API_SPECIFICATION.md` - API 명세서
- `Customer App Detailed Function Specification.md` - 고객 앱 기능 명세
- `Merchant App Detailed Feature Specification.md` - 상인 앱 기능 명세

## 🤝 기여 가이드

### 코드 스타일
- ESLint 및 Prettier 설정 준수
- TypeScript 타입 정의 필수
- 컴포넌트명은 PascalCase 사용
- 함수명은 camelCase 사용

### 커밋 메시지 규칙
```
feat: 새로운 기능 추가
fix: 버그 수정
docs: 문서 수정
style: 코드 포맷팅
refactor: 코드 리팩토링
test: 테스트 코드 추가
chore: 빌드 프로세스 또는 보조 도구 변경
```

### 브랜치 전략
- `main`: 프로덕션 브랜치
- `develop`: 개발 브랜치
- `feature/*`: 기능 개발 브랜치
- `hotfix/*`: 긴급 수정 브랜치

---

**마지막 업데이트**: 2024년 12월  
**프로젝트 상태**: 활발한 개발 중  
**다음 마일스톤**: 실시간 비디오 스트리밍 구현