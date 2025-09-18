# DealLive 백엔드 API 명세서

## 기본 정보
- **Base URL**: `http://localhost:3000`
- **인증 방식**: JWT Bearer Token
- **Content-Type**: `application/json`
- **프론트엔드 URL**: `http://localhost:3001`
- **WebSocket URL**: `ws://localhost:3000/ws`

---

## 인증 API (Auth)

### 1. 회원가입
- **Endpoint**: `POST /api/auth/register`
- **설명**: 새로운 사용자 회원가입
- **인증 필요**: ❌
- **Request Body**:
  ```json
  {
    "phone": "01012345678",
    "userType": "CUSTOMER" | "MERCHANT",
    "businessNumber": "123-45-67890", // MERCHANT만 필요
    "storeName": "나의 가게",          // MERCHANT만 필요
    "address": "서울시 강남구"          // MERCHANT만 필요
  }
  ```
- **Response**:
  ```json
  {
    "accessToken": "jwt_token",
    "user": {
      "id": "user_id",
      "phone": "01012345678",
      "userType": "CUSTOMER" | "MERCHANT"
    }
  }
  ```

### 2. 로그인
- **Endpoint**: `POST /api/auth/login`
- **설명**: 사용자 로그인
- **인증 필요**: ❌
- **Request Body**:
  ```json
  {
    "phone": "01012345678",
    "userType": "CUSTOMER" | "MERCHANT"
  }
  ```
- **Response**:
  ```json
  {
    "accessToken": "jwt_token",
    "user": {
      "id": "user_id",
      "phone": "01012345678",
      "userType": "CUSTOMER" | "MERCHANT"
    }
  }
  ```

---

## 사용자 API (Users)

### 1. 프로필 조회
- **Endpoint**: `GET /api/users/profile`
- **설명**: 현재 사용자의 프로필 정보 조회
- **인증 필요**: ✅
- **Response**: 사용자 프로필 정보

### 2. 프로필 수정
- **Endpoint**: `PUT /api/users/profile`
- **설명**: 현재 사용자의 프로필 정보 수정
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "name": "사용자 이름",
    "email": "user@example.com",
    "address": "주소",
    "preferences": {
      "notifications": true,
      "marketing": false
    }
  }
  ```
- **Response**: 수정된 프로필 정보

### 3. 현재 사용자 정보 조회
- **Endpoint**: `GET /api/users/me`
- **설명**: 현재 로그인한 사용자의 기본 정보 조회
- **인증 필요**: ✅
- **Response**: 현재 사용자 정보

---

## 상점 API (Stores)

### 1. 상점 생성
- **Endpoint**: `POST /api/stores`
- **설명**: 새로운 상점 생성 (MERCHANT만 가능)
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "name": "상점 이름",
    "description": "상점 설명",
    "address": "상점 주소",
    "phone": "상점 전화번호",
    "businessHours": "영업 시간"
  }
  ```
- **Response**: 생성된 상점 정보

### 2. 전체 상점 조회
- **Endpoint**: `GET /api/stores`
- **설명**: 모든 상점 목록 조회
- **인증 필요**: ❌
- **Response**: 상점 목록 배열

### 3. 상점 상세 조회
- **Endpoint**: `GET /api/stores/:id`
- **설명**: 특정 상점 상세 정보 조회
- **인증 필요**: ❌
- **Response**: 상점 상세 정보

### 4. 내 상점 조회
- **Endpoint**: `GET /api/stores/my/store`
- **설명**: 현재 로그인한 사용자의 상점 정보 조회
- **인증 필요**: ✅
- **Response**: 사용자의 상점 정보

### 5. 상점 수정
- **Endpoint**: `PUT /api/stores`
- **설명**: 현재 사용자의 상점 정보 수정
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "name": "수정된 상점 이름",
    "description": "수정된 상점 설명",
    "address": "수정된 주소",
    "phone": "수정된 전화번호",
    "businessHours": "수정된 영업 시간"
  }
  ```
- **Response**: 수정된 상점 정보

### 6. 상점 삭제
- **Endpoint**: `DELETE /api/stores`
- **설명**: 현재 사용자의 상점 삭제
- **인증 필요**: ✅
- **Response**: 204 No Content

### 7. 상점 통계 조회
- **Endpoint**: `GET /api/stores/:id/stats`
- **설명**: 특정 상점의 통계 정보 조회
- **인증 필요**: ❌
- **Response**: 상점 통계 정보

### 8. 사용자별 상점 조회
- **Endpoint**: `GET /api/stores/user/:userId`
- **설명**: 특정 사용자의 상점 정보 조회
- **인증 필요**: ❌
- **Response**: 사용자의 상점 정보

---

## 라이브 세션 API (Live Sessions)

### 1. 라이브 세션 생성
- **Endpoint**: `POST /api/live-sessions`
- **설명**: 새로운 라이브 세션 생성 (MERCHANT만 가능)
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "title": "라이브 세션 제목",
    "description": "라이브 세션 설명",
    "scheduledStart": "2024-01-01T10:00:00Z",
    "scheduledEnd": "2024-01-01T12:00:00Z",
    "products": ["product_id1", "product_id2"]
  }
  ```
- **Response**: 생성된 라이브 세션 정보

### 2. 전체 라이브 세션 조회
- **Endpoint**: `GET /api/live-sessions`
- **설명**: 모든 라이브 세션 목록 조회
- **인증 필요**: ❌
- **Response**: 라이브 세션 목록 배열

### 3. 예정된 라이브 세션 조회
- **Endpoint**: `GET /api/live-sessions/upcoming`
- **설명**: 예정된 라이브 세션 목록 조회
- **인증 필요**: ❌
- **Response**: 예정된 라이브 세션 목록

### 4. 현재 라이브 중인 세션 조회
- **Endpoint**: `GET /api/live-sessions/live-now`
- **설명**: 현재 라이브 중인 세션 목록 조회
- **인증 필요**: ❌
- **Response**: 현재 라이브 중인 세션 목록

### 5. 라이브 세션 상세 조회
- **Endpoint**: `GET /api/live-sessions/:id`
- **설명**: 특정 라이브 세션 상세 정보 조회
- **인증 필요**: ❌
- **Response**: 라이브 세션 상세 정보

### 6. 상점별 라이브 세션 조회
- **Endpoint**: `GET /api/live-sessions/store/:storeId`
- **설명**: 특정 상점의 라이브 세션 목록 조회
- **인증 필요**: ❌
- **Response**: 상점의 라이브 세션 목록

### 7. 라이브 세션 수정
- **Endpoint**: `PUT /api/live-sessions/:id`
- **설명**: 특정 라이브 세션 정보 수정
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "title": "수정된 제목",
    "description": "수정된 설명",
    "scheduledStart": "2024-01-01T11:00:00Z",
    "scheduledEnd": "2024-01-01T13:00:00Z",
    "products": ["product_id3", "product_id4"]
  }
  ```
- **Response**: 수정된 라이브 세션 정보

### 8. 라이브 세션 삭제
- **Endpoint**: `DELETE /api/live-sessions/:id`
- **설명**: 특정 라이브 세션 삭제
- **인증 필요**: ✅
- **Response**: 204 No Content

### 9. 라이브 세션 시작
- **Endpoint**: `POST /api/live-sessions/:id/start`
- **설명**: 특정 라이브 세션 시작
- **인증 필요**: ✅
- **Response**: 시작된 라이브 세션 정보

### 10. 라이브 세션 종료
- **Endpoint**: `POST /api/live-sessions/:id/end`
- **설명**: 특정 라이브 세션 종료
- **인증 필요**: ✅
- **Response**: 종료된 라이브 세션 정보

### 11. 내 라이브 세션 조회
- **Endpoint**: `GET /api/live-sessions/my/sessions`
- **설명**: 현재 사용자의 라이브 세션 목록 조회
- **인증 필요**: ✅
- **Response**: 사용자의 라이브 세션 목록

---

## 주문 API (Orders)

### 1. 주문 생성
- **Endpoint**: `POST /api/orders`
- **설명**: 새로운 주문 생성
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "items": [
      {
        "productId": "product_id",
        "quantity": 2,
        "price": 10000
      }
    ],
    "totalAmount": 20000,
    "shippingAddress": "배송 주소",
    "paymentMethod": "CARD" | "BANK_TRANSFER"
  }
  ```
- **Response**: 생성된 주문 정보

### 2. 전체 주문 조회
- **Endpoint**: `GET /api/orders`
- **설명**: 모든 주문 목록 조회 (관리자용)
- **인증 필요**: ✅
- **Response**: 주문 목록 배열

### 3. 주문 상세 조회
- **Endpoint**: `GET /api/orders/:id`
- **설명**: 특정 주문 상세 정보 조회
- **인증 필요**: ✅
- **Response**: 주문 상세 정보

### 4. 내 주문 조회
- **Endpoint**: `GET /api/orders/my/orders`
- **설명**: 현재 사용자의 주문 목록 조회
- **인증 필요**: ✅
- **Response**: 사용자의 주문 목록

### 5. 상점별 주문 조회
- **Endpoint**: `GET /api/orders/store/:storeId`
- **설명**: 특정 상점의 주문 목록 조회
- **인증 필요**: ✅
- **Response**: 상점의 주문 목록

### 6. 주문 수정
- **Endpoint**: `PUT /api/orders/:id`
- **설명**: 특정 주문 정보 수정
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "shippingAddress": "수정된 배송 주소",
    "status": "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED"
  }
  ```
- **Response**: 수정된 주문 정보

### 7. 주문 상태 수정
- **Endpoint**: `PUT /api/orders/:id/status/:status`
- **설명**: 특정 주문의 상태 수정
- **인증 필요**: ✅
- **Response**: 상태 수정된 주문 정보

### 8. 주문 취소
- **Endpoint**: `DELETE /api/orders/:id/cancel`
- **설명**: 특정 주문 취소
- **인증 필요**: ✅
- **Response**: 취소된 주문 정보

### 9. 상점 통계 조회
- **Endpoint**: `GET /api/orders/store/:storeId/stats`
- **설명**: 특정 상점의 주문 통계 조회
- **인증 필요**: ✅
- **Response**: 상점 주문 통계 정보

### 10. 관리자 전체 주문 조회
- **Endpoint**: `GET /api/orders/admin/all`
- **설명**: 모든 주문 목록 조회 (관리자용)
- **인증 필요**: ✅
- **Response**: 전체 주문 목록

### 11. 관리자 주문 상태 수정
- **Endpoint**: `PUT /api/orders/admin/:id/status`
- **설명**: 특정 주문의 상태 수정 (관리자용)
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "status": "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED"
  }
  ```
- **Response**: 상태 수정된 주문 정보

---

## 상품 API (Products)

### 1. 상품 생성
- **Endpoint**: `POST /api/products`
- **설명**: 새로운 상품 생성 (MERCHANT만 가능)
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "name": "상품 이름",
    "description": "상품 설명",
    "price": 10000,
    "originalPrice": 15000,
    "stock": 100,
    "category": "카테고리",
    "images": ["image_url1", "image_url2"],
    "isFeatured": false
  }
  ```
- **Response**: 생성된 상품 정보

### 2. 전체 상품 조회
- **Endpoint**: `GET /api/products`
- **설명**: 모든 상품 목록 조회
- **인증 필요**: ❌
- **Response**: 상품 목록 배열

### 3. 추천 상품 조회
- **Endpoint**: `GET /api/products/featured`
- **설명**: 추천 상품 목록 조회
- **인증 필요**: ❌
- **Query Parameters**: `limit` (기본값: 10)
- **Response**: 추천 상품 목록

### 4. 할인 상품 조회
- **Endpoint**: `GET /api/products/sale`
- **설명**: 할인 중인 상품 목록 조회
- **인증 필요**: ❌
- **Response**: 할인 상품 목록

### 5. 상품 검색
- **Endpoint**: `GET /api/products/search`
- **설명**: 키워드로 상품 검색
- **인증 필요**: ❌
- **Query Parameters**: `q` (검색 키워드)
- **Response**: 검색된 상품 목록

### 6. 카테고리별 상품 조회
- **Endpoint**: `GET /api/products/category/:category`
- **설명**: 특정 카테고리의 상품 목록 조회
- **인증 필요**: ❌
- **Response**: 카테고리별 상품 목록

### 7. 상품 상세 조회
- **Endpoint**: `GET /api/products/:id`
- **설명**: 특정 상품 상세 정보 조회
- **인증 필요**: ❌
- **Response**: 상품 상세 정보

### 8. 상점별 상품 조회
- **Endpoint**: `GET /api/products/store/:storeId`
- **설명**: 특정 상점의 상품 목록 조회
- **인증 필요**: ❌
- **Response**: 상점의 상품 목록

### 9. 내 상점 상품 조회
- **Endpoint**: `GET /api/products/my/store`
- **설명**: 현재 사용자의 상점 상품 목록 조회
- **인증 필요**: ✅
- **Response**: 사용자 상점의 상품 목록

### 10. 상품 수정
- **Endpoint**: `PUT /api/products/:id`
- **설명**: 특정 상품 정보 수정
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "name": "수정된 상품 이름",
    "description": "수정된 상품 설명",
    "price": 12000,
    "originalPrice": 18000,
    "category": "수정된 카테고리",
    "images": ["new_image_url"],
    "isFeatured": true
  }
  ```
- **Response**: 수정된 상품 정보

### 11. 상품 재고 수정
- **Endpoint**: `PUT /api/products/:id/stock`
- **설명**: 특정 상품의 재고 수량 설정
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "quantity": 50
  }
  ```
- **Response**: 재고 수정된 상품 정보

### 12. 상품 재고 감소
- **Endpoint**: `PUT /api/products/:id/stock/decrease`
- **설명**: 특정 상품의 재고 감소
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "quantity": 5
  }
  ```
- **Response**: 재고 감소된 상품 정보

### 13. 상품 재고 증가
- **Endpoint**: `PUT /api/products/:id/stock/increase`
- **설명**: 특정 상품의 재고 증가
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "quantity": 10
  }
  ```
- **Response**: 재고 증가된 상품 정보

### 14. 상품 상태 수정
- **Endpoint**: `PUT /api/products/:id/status/:status`
- **설명**: 특정 상품의 상태 수정
- **인증 필요**: ✅
- **Response**: 상태 수정된 상품 정보

### 15. 상품 삭제
- **Endpoint**: `DELETE /api/products/:id`
- **설명**: 특정 상품 삭제
- **인증 필요**: ✅
- **Response**: 204 No Content

### 16. 상점 통계 조회
- **Endpoint**: `GET /api/products/store/:storeId/stats`
- **설명**: 특정 상점의 상품 통계 조회
- **인증 필요**: ✅
- **Response**: 상점 상품 통계 정보

### 17. 내 상점 통계 조회
- **Endpoint**: `GET /api/products/my/store/stats`
- **설명**: 현재 사용자 상점의 상품 통계 조회
- **인증 필요**: ✅
- **Response**: 사용자 상점 상품 통계 정보

### 18. 관리자 전체 상품 조회
- **Endpoint**: `GET /api/products/admin/all`
- **설명**: 모든 상품 목록 조회 (관리자용)
- **인증 필요**: ✅
- **Response**: 전체 상품 목록

### 19. 관리자 상품 상태 수정
- **Endpoint**: `PUT /api/products/admin/:id/status`
- **설명**: 특정 상품의 상태 수정 (관리자용)
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "status": "ACTIVE" | "INACTIVE"
  }
  ```
- **Response**: 상태 수정된 상품 정보

---

## 결제 API (Payments)

### 1. 결제 처리
- **Endpoint**: `POST /api/payments/process`
- **설명**: 주문에 대한 결제 처리
- **인증 필요**: ✅
- **Request Body**:
  ```json
  {
    "orderId": "order_id",
    "amount": 20000,
    "paymentMethod": "CARD" | "BANK_TRANSFER" | "VIRTUAL_ACCOUNT" | "MOBILE",
    "paymentDetails": {
      "cardNumber": "1234-5678-9012-3456",
      "expiryDate": "12/25",
      "cvc": "123"
    }
  }
  ```
- **Response**: 결제 처리 결과

### 2. 결제 상태 조회
- **Endpoint**: `GET /api/payments/status/:paymentId`
- **설명**: 특정 결제의 상태 조회
- **인증 필요**: ✅
- **Response**: 결제 상태 정보

### 3. 주문별 결제 조회
- **Endpoint**: `GET /api/payments/order/:orderId`
- **설명**: 특정 주문의 결제 정보 조회
- **인증 필요**: ✅
- **Response**: 주문 결제 정보

### 4. 결제 취소
- **Endpoint**: `POST /api/payments/cancel/:paymentId`
- **설명**: 특정 결제 취소
- **인증 필요**: ✅
- **Response**: 결제 취소 결과

---

## 웹소켓 API (WebSocket)

### 연결 정보
- **Endpoint**: `ws://localhost:3000/ws`
- **인증**: JWT Token (handshake.auth.token 또는 handshake.query.token)
- **Namespace**: `/ws`

### 이벤트 목록

#### 1. join_live_session
- **클라이언트 → 서버**: 라이브 세션 참여
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "role": "broadcaster" | "viewer"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "sessionId": "session_id",
    "role": "broadcaster" | "viewer"
  }
  ```

#### 2. leave_live_session
- **클라이언트 → 서버**: 라이브 세션 떠나기
- **Data**:
  ```json
  {
    "sessionId": "session_id"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "sessionId": "session_id"
  }
  ```

#### 3. send_chat_message
- **클라이언트 → 서버**: 채팅 메시지 전송
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "message": "채팅 메시지"
  }
  ```
- **Response**:
  ```json
  {
    "success": true
  }
  ```

#### 4. product_interest
- **클라이언트 → 서버**: 상품 관심 표시
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "productId": "product_id"
  }
  ```
- **Response**:
  ```json
  {
    "success": true
  }
  ```

#### 5. live_session_status
- **클라이언트 → 서버**: 라이브 세션 상태 변경
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "status": "LIVE" | "ENDED" | "SCHEDULED"
  }
  ```
- **Response**:
  ```json
  {
    "success": true
  }
  ```

#### 6. order_created
- **클라이언트 → 서버**: 주문 생성 알림
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "orderId": "order_id"
  }
  ```
- **Response**:
  ```json
  {
    "success": true
  }
  ```

#### 7. order_status_changed
- **클라이언트 → 서버**: 주문 상태 변경 알림
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "orderId": "order_id",
    "status": "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED",
    "customerId": "customer_id"
  }
  ```
- **Response**:
  ```json
  {
    "success": true
  }
  ```

### 서버 → 클라이언트 이벤트

#### 1. viewer_count
- **설명**: 라이브 세션 시청자 수 업데이트
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "count": 15
  }
  ```

#### 2. chat_message
- **설명**: 채팅 메시지 브로드캐스트
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "userId": "user_id",
    "userEmail": "user@example.com",
    "message": "채팅 메시지",
    "timestamp": "2024-01-01T12:00:00Z"
  }
  ```

#### 3. product_interest
- **설명**: 상품 관심 알림 (판매자에게)
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "productId": "product_id",
    "userId": "user_id",
    "timestamp": "2024-01-01T12:00:00Z"
  }
  ```

#### 4. session_status
- **설명**: 라이브 세션 상태 변경 알림
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "status": "LIVE" | "ENDED" | "SCHEDULED",
    "timestamp": "2024-01-01T12:00:00Z"
  }
  ```

#### 5. new_order
- **설명**: 새 주문 알림 (판매자에게)
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "orderId": "order_id",
    "timestamp": "2024-01-01T12:00:00Z"
  }
  ```

#### 6. order_status_update
- **설명**: 주문 상태 업데이트 알림
- **Data**:
  ```json
  {
    "sessionId": "session_id",
    "orderId": "order_id",
    "status": "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED" | "CANCELLED",
    "timestamp": "2024-01-01T12:00:00Z"
  }
  ```

## 에러 응답 형식

모든 API 엔드포인트는 다음과 같은 형식으로 에러를 반환합니다:

```json
{
  "statusCode": 400,
  "message": "에러 메시지",
  "error": "Bad Request"
}
```

### 공통 HTTP 상태 코드

- **200**: 성공
- **201**: 생성 성공
- **400**: 잘못된 요청
- **401**: 인증 실패
- **403**: 권한 없음
- **404**: 리소스를 찾을 수 없음
- **409**: 충돌 (중복 데이터 등)
- **500**: 서버 내부 오류

## 인증 및 권한

### JWT 토큰 형식
```
Authorization: Bearer <JWT_TOKEN>
```

### 토큰 페이로드 예시
```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "role": "CUSTOMER" | "MERCHANT",
  "iat": 1640995200,
  "exp": 1641081600
}
```

### 권한 레벨
- **CUSTOMER**: 일반 고객 권한
- **MERCHANT**: 판매자 권한
- **ADMIN**: 관리자 권한 (향후 확장)
  ```
- **Response**:
  ```json
  {
    "success": true,
    "sessionId": "live_session_id"
  }
  ```

#### 2. leave_live_session
- **클라이언트 → 서버**: 라이브 세션 퇴장
- **Data**:
  ```json
  {
    "sessionId": "live_session_id"
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "sessionId": "live_session_id"
  }
  ```

#### 3. send_chat_message
- **클라이언트 → 서버**: 채팅 메시지 전송
- **Data**:
  ```json
  {
    "sessionId": "live_session_id",
    "message": "채팅 메시지 내용"
  }
  ```
- **Response**:
  ```json
  {
    "success": true
  }
  ```

#### 4. product_interest
- **클라이언트 → 서버**: 상품 관심 표현
- **Data**:
  ```json
  {
    "sessionId": "live_session_id",
    "productId": "product_id"
  }
  ```
- **Response**:
  ```json
  {
    "success": true
  }
  ```

### 서버 → 클라이언트 이벤트

#### 1. connected
- **서버 → 클라이언트**: 웹소켓 연결 성공
- **Data**:
  ```json
  {
    "message": "WebSocket connected successfully",
    "userId": "user_id"
  }
  ```

#### 2. viewer_count
- **서버 → 클라이언트**: 시청자 수 업데이트
- **Data**:
  ```json
  {
    "sessionId": "live_session_id",
    "count": 15
  }
  ```

#### 3. chat_message
- **서버 → 클라이언트**: 채팅 메시지 브로드캐스트
- **Data**:
  ```json
  {
    "sessionId": "live_session_id",
    "userId": "user_id",
    "userEmail": "user@example.com",
    "message": "채팅 메시지 내용",
    "timestamp": "2024-01-01T10:00:00Z"
  }
  ```

#### 4. product_interest
- **서버 → 클라이언트**: 상품 관심 알림 (판매자용)
- **Data**:
  ```json
  {
    "sessionId": "live_session_id",
    "productId": "product_id",
    "userId": "user_id",
    "timestamp": "2024-01-01T10:00:00Z"
  }
  ```

---

## 공통 응답 형식

### 성공 응답
```json
{
  "success": true,
  "data": { ... },
  "message": "요청이 성공적으로 처리되었습니다"
}
```

### 에러 응답
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "에러 메시지",
    "details": { ... }
  }
}
```

### 주요 에러 코드
- `UNAUTHORIZED`: 인증 필요
- `FORBIDDEN`: 권한 없음
- `NOT_FOUND`: 리소스를 찾을 수 없음
- `VALIDATION_ERROR`: 입력값 검증 실패
- `INTERNAL_SERVER_ERROR`: 서버 내부 오류

---

## 인증 헤더
```http
Authorization: Bearer {jwt_token}
```

## 페이지네이션
일부 목록 API는 페이지네이션을 지원합니다:
```http
GET /api/resource?page=1&limit=20
```

Response:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "pages": 5
  }
}
```