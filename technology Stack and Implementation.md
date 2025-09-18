# DealLive - 기술 스택 및 구현 상세

## 📋 프로젝트 개요

**DealLive**는 지역 상인들이 라이브 스트리밍을 통해 상품을 판매하고, 고객들이 실시간으로 상품을 주문할 수 있는 하이퍼로컬 라이브 커머스 플랫폼입니다.

### 🎯 핵심 가치
- **하이퍼로컬**: 3km 반경 내 지역 상인 중심
- **실시간 상호작용**: 라이브 스트리밍 + 채팅 + 즉시 주문
- **간편한 픽업**: 온라인 주문 → 오프라인 픽업

### 📊 현재 구현 상태 (2024년 12월 기준)

#### ✅ 완료된 기능 (7개)
- 사용자 인증 시스템 (JWT 기반)
- 상인/고객 회원가입 및 로그인
- 기본 상품 관리 (CRUD)
- 주문 생성 및 조회
- 결제 시스템 (Toss Payments 연동)
- 실시간 채팅 (Socket.IO)
- 기본 UI/UX 컴포넌트

#### 🚧 진행 중인 기능 (4개)
- 라이브 스트리밍 (WebRTC 구현 중)
- 위치 기반 서비스 (Kakao Maps 연동 중)
- 푸시 알림 시스템
- 관리자 대시보드

#### ❌ 미구현 기능 (4개)
- AI 상품 추천
- 리뷰/평점 시스템
- 멀티 스트리밍 연동
- 고급 분석 도구

## 🏗️ 전체 시스템 아키텍처

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                         │
├──────────────────────┬──────────────────────────────────────┤
│   Merchant App       │        Customer App                  │
│   - Next.js 14       │        - Next.js 14                  │
│   - TypeScript       │        - TypeScript                  │
│   - Tailwind CSS     │        - Tailwind CSS                │
└──────────────────────┴──────────────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway                            │
│                   NestJS + Socket.IO                        │
└─────────────────────────────────────────────────────────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        ▼                      ▼                      ▼
┌──────────────┐    ┌──────────────────┐    ┌──────────────┐
│  API Server  │    │  Media Server    │    │ Chat Server  │
│   NestJS     │    │  (계획 중)        │    │ Socket.IO    │
│   Prisma ORM │    │  WebRTC          │    │ Redis        │
└──────────────┘    └──────────────────┘    └──────────────┘
        │                      │                      │
        └──────────────────────┼──────────────────────┘
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                      Data Layer                             │
├─────────────┬──────────────┬──────────────┬────────────────┤
│ PostgreSQL  │    Redis     │  File System │   Cloudinary   │
│ (주문/회원)  │   (캐시/세션) │  (로컬 개발)  │  (이미지)      │
└─────────────┴──────────────┴──────────────┴────────────────┘
```

## 📦 현재 기술 스택

### Frontend
```json
{
  "framework": "Next.js 14.2.5 + TypeScript",
  "styling": "Tailwind CSS + Shadcn/ui",
  "state": "React Context + Zustand",
  "http": "Axios",
  "forms": "React Hook Form + Zod",
  "ui_components": "Shadcn/ui + Lucide Icons",
  "maps": "Kakao Maps API (연동 예정)",
  "video": "WebRTC (구현 예정)"
}
```

### Backend
```json
{
  "framework": "NestJS 10.3.2",
  "language": "TypeScript",
  "validation": "class-validator + class-transformer",
  "auth": "@nestjs/passport + @nestjs/jwt",
  "database": "Prisma ORM + PostgreSQL",
  "payment": "Toss Payments API",
  "websocket": "@nestjs/websockets + Socket.IO",
  "file_upload": "Multer + Cloudinary",
  "testing": "Jest + Supertest"
}
```

### 데이터베이스
```json
{
  "primary": "PostgreSQL 15",
  "orm": "Prisma 5.7.1",
  "cache": "Redis (개발 예정)",
  "file_storage": "로컬 파일 시스템 (개발용)"
}
```

## 🗂️ 현재 프로젝트 구조

### Backend (NestJS)
```
backend/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   ├── auth/
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── dto/
│   │   │   ├── login.dto.ts
│   │   │   └── register.dto.ts
│   │   ├── guards/
│   │   │   └── jwt-auth.guard.ts
│   │   └── strategies/
│   │       └── jwt.strategy.ts
│   ├── users/
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   └── dto/
│   │       └── create-user.dto.ts
│   ├── products/
│   │   ├── products.module.ts
│   │   ├── products.controller.ts
│   │   ├── products.service.ts
│   │   └── dto/
│   │       ├── create-product.dto.ts
│   │       └── update-product.dto.ts
│   ├── orders/
│   │   ├── orders.module.ts
│   │   ├── orders.controller.ts
│   │   ├── orders.service.ts
│   │   └── dto/
│   │       └── create-order.dto.ts
│   ├── payments/
│   │   ├── payments.module.ts
│   │   ├── payments.controller.ts
│   │   └── payments.service.ts
│   ├── chat/
│   │   ├── chat.module.ts
│   │   ├── chat.gateway.ts
│   │   └── chat.service.ts
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   └── common/
│       ├── decorators/
│       ├── filters/
│       ├── guards/
│       └── pipes/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── test/
├── package.json
└── nest-cli.json
```

### Frontend (Next.js)
```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── merchant/
│   │   │   ├── dashboard/
│   │   │   ├── products/
│   │   │   ├── orders/
│   │   │   └── live/
│   │   ├── customer/
│   │   │   ├── dashboard/
│   │   │   ├── live/
│   │   │   └── orders/
│   │   └── api/
│   ├── components/
│   │   ├── ui/
│   │   ├── auth/
│   │   ├── merchant/
│   │   ├── customer/
│   │   └── common/
│   ├── lib/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── utils.ts
│   │   └── validations.ts
│   ├── hooks/
│   ├── store/
│   └── types/
├── public/
├── package.json
├── tailwind.config.js
└── next.config.js
```

## 📊 현재 구현된 API 엔드포인트

### 인증 API
- `POST /auth/register` - 회원가입
- `POST /auth/login` - 로그인
- `POST /auth/refresh` - 토큰 갱신
- `POST /auth/logout` - 로그아웃

### 사용자 API
- `GET /users/profile` - 프로필 조회
- `PUT /users/profile` - 프로필 수정
- `GET /users/me` - 내 정보 조회

### 상품 API
- `GET /products` - 상품 목록 조회
- `POST /products` - 상품 생성 (상인)
- `GET /products/:id` - 상품 상세 조회
- `PUT /products/:id` - 상품 수정 (상인)
- `DELETE /products/:id` - 상품 삭제 (상인)

### 주문 API
- `POST /orders` - 주문 생성
- `GET /orders` - 주문 목록 조회
- `GET /orders/:id` - 주문 상세 조회
- `PUT /orders/:id/status` - 주문 상태 변경 (상인)

### 결제 API
- `POST /payments/request` - 결제 요청
- `POST /payments/confirm` - 결제 승인
- `POST /payments/webhook` - 결제 웹훅

### WebSocket 이벤트
- `join-room` - 채팅방 입장
- `leave-room` - 채팅방 퇴장
- `send-message` - 메시지 전송
- `receive-message` - 메시지 수신

## 🔄 향후 구현 예정 기능

### 1. 라이브 스트리밍 시스템 (Phase 2)
```typescript
// WebRTC 기반 라이브 스트리밍 (계획)
interface LiveStreamConfig {
  video: {
    width: 1280;
    height: 720;
    frameRate: 30;
    bitrate: 2500; // kbps
  };
  audio: {
    sampleRate: 48000;
    channels: 2;
    bitrate: 128; // kbps
  };
}

// 라이브 세션 모델 (추가 예정)
model LiveSession {
  id          String   @id @default(cuid())
  title       String
  description String?
  status      LiveStatus @default(SCHEDULED)
  streamKey   String   @unique
  hlsUrl      String?
  viewerCount Int      @default(0)
  startedAt   DateTime?
  endedAt     DateTime?
  createdAt   DateTime @default(now())
  
  // Relations
  merchantId String
  merchant   User @relation(fields: [merchantId], references: [id])
  products   Product[]
  orders     Order[]
  
  @@map("live_sessions")
}

enum LiveStatus {
  SCHEDULED
  LIVE
  ENDED
}
```

### 2. 위치 기반 서비스 (Phase 2)
```typescript
// Kakao Maps 연동 (계획)
interface LocationService {
  getCurrentLocation(): Promise<{ lat: number; lng: number }>;
  searchNearbyMerchants(location: Location, radius: number): Promise<Merchant[]>;
  calculateDistance(from: Location, to: Location): number;
  getAddressFromCoords(lat: number, lng: number): Promise<string>;
}

// 상점 위치 모델 (추가 예정)
model Store {
  id          String   @id @default(cuid())
  name        String
  description String?
  address     String
  latitude    Float?
  longitude   Float?
  category    String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  
  // Relations
  merchantId String @unique
  merchant   User @relation(fields: [merchantId], references: [id])
  
  @@map("stores")
}
```

### 3. 푸시 알림 시스템 (Phase 2)
```typescript
// Firebase Cloud Messaging 연동 (계획)
interface NotificationService {
  sendToUser(userId: string, notification: Notification): Promise<void>;
  sendToTopic(topic: string, notification: Notification): Promise<void>;
  subscribeToTopic(userId: string, topic: string): Promise<void>;
}

interface Notification {
  title: string;
  body: string;
  data?: Record<string, any>;
  imageUrl?: string;
}
```

## 🧪 테스트 전략

### 단위 테스트 (Jest)
```typescript
// 예시: 주문 서비스 테스트
describe('OrdersService', () => {
  let service: OrdersService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [OrdersService, PrismaService],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('create', () => {
    it('should create order successfully', async () => {
      const createOrderDto = {
        items: [{ productId: 'product1', quantity: 2, price: 10000 }],
        totalAmount: 20000,
        pickupTime: new Date(),
      };

      const result = await service.create('customer1', createOrderDto);
      
      expect(result).toBeDefined();
      expect(result.totalAmount).toBe(20000);
    });

    it('should throw error when insufficient stock', async () => {
      // 재고 부족 시나리오 테스트
    });
  });
});
```

### E2E 테스트 (Supertest)
```typescript
// 예시: API 엔드포인트 테스트
describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/auth/login (POST)', () => {
    return request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'test@example.com', password: 'password' })
      .expect(200)
      .expect((res) => {
        expect(res.body.access_token).toBeDefined();
      });
  });
});
```

## 🚀 배포 계획

### 개발 환경
- **Frontend**: Vercel 또는 Netlify
- **Backend**: Railway 또는 Heroku
- **Database**: Supabase PostgreSQL
- **File Storage**: Cloudinary

### 프로덕션 환경 (향후)
- **Frontend**: AWS CloudFront + S3
- **Backend**: AWS ECS + Application Load Balancer
- **Database**: AWS RDS PostgreSQL
- **Cache**: AWS ElastiCache Redis
- **Media**: AWS S3 + CloudFront
- **Monitoring**: AWS CloudWatch + Sentry

### Docker 설정 (계획)
```dockerfile
# Backend Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3001

CMD ["npm", "run", "start:prod"]
```

## 📊 성능 최적화 계획

### 데이터베이스 최적화
- 인덱스 최적화 (사용자 ID, 상품 ID, 주문 날짜)
- 쿼리 최적화 (N+1 문제 해결)
- 커넥션 풀링
- 읽기 전용 복제본 활용

### API 최적화
- Redis 캐싱 (상품 목록, 사용자 세션)
- API 응답 압축 (gzip)
- 페이지네이션 구현
- Rate Limiting

### 프론트엔드 최적화
- 코드 스플리팅 (Next.js 자동)
- 이미지 최적화 (Next.js Image 컴포넌트)
- 서버 사이드 렌더링 (SSR)
- 정적 사이트 생성 (SSG)

## 🔐 보안 강화 계획

### 인증/인가
- JWT 토큰 만료 시간 단축 (15분)
- Refresh Token 로테이션
- 다중 인증 (2FA) 지원
- OAuth 소셜 로그인 (Google, Kakao)

### 데이터 보호
- 개인정보 암호화 (AES-256)
- SQL Injection 방지 (Prisma ORM)
- XSS 방지 (입력값 검증)
- CSRF 토큰 적용

### API 보안
- Rate Limiting (IP별, 사용자별)
- API 키 관리
- HTTPS 강제 적용
- CORS 정책 설정

## 📈 확장 계획

### Phase 1 (현재 - 2024년 12월)
- ✅ 기본 인증 시스템
- ✅ 상품/주문 관리
- ✅ 결제 시스템
- ✅ 실시간 채팅

### Phase 2 (2025년 1-3월)
- 🚧 라이브 스트리밍
- 🚧 위치 기반 서비스
- 🚧 푸시 알림
- 🚧 관리자 대시보드

### Phase 3 (2025년 4-6월)
- ❌ AI 상품 추천
- ❌ 리뷰/평점 시스템
- ❌ 멀티 스트리밍 연동
- ❌ 고급 분석 도구

### Phase 4 (2025년 7월 이후)
- 모바일 앱 (React Native)
- 상인 교육 플랫폼
- B2B 파트너십 API
- 글로벌 확장

## 💰 예상 운영 비용 (월간)

### 개발 단계
| 항목 | 비용 | 설명 |
|-----|------|-----|
| Vercel Pro | $20 | Frontend 호스팅 |
| Railway Pro | $20 | Backend 호스팅 |
| Supabase Pro | $25 | PostgreSQL 데이터베이스 |
| Cloudinary | $89 | 이미지 저장/최적화 |
| 도메인 | $10 | .com 도메인 |
| **총합** | **$164** | 초기 개발 단계 |

### 프로덕션 단계 (예상)
| 항목 | 비용 | 설명 |
|-----|------|-----|
| AWS EC2 | $200 | 서버 인스턴스 |
| AWS RDS | $100 | PostgreSQL 데이터베이스 |
| AWS S3 + CloudFront | $50 | 파일 저장/CDN |
| AWS ElastiCache | $50 | Redis 캐시 |
| Toss Payments | 2.9% | 결제 수수료 |
| **총합** | **$400+** | 프로덕션 운영 |

## 📚 참고 문서

### 기술 문서
- [NestJS 공식 문서](https://docs.nestjs.com/)
- [Next.js 공식 문서](https://nextjs.org/docs)
- [Prisma 공식 문서](https://www.prisma.io/docs)
- [Toss Payments API](https://docs.tosspayments.com/)

### 프로젝트 문서
- [API 명세서](./backend/API_SPECIFICATION.md)
- [기능 명세서](./Merchant%20App%20Detailed%20Feature%20Specification.md)
- [개발 가이드](./Development%20schedule%20and%20MVP%20implementation%20guide.md)

---

**마지막 업데이트**: 2024년 12월 31일  
**프로젝트 상태**: 개발 진행 중 (Phase 1 완료, Phase 2 진행 중)  
**다음 마일스톤**: 라이브 스트리밍 기능 구현 (2025년 1월 목표)
## 💾 현재 데이터베이스 스키마 (Prisma)

### User 모델
```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  phone     String?  @unique
  name      String?
  userType  UserType
  password  String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  // Relations
  products Product[]
  orders   Order[]
  
  @@map("users")
}

enum UserType {
  MERCHANT
  CUSTOMER
}
```

### Product 모델
```prisma
model Product {
  id          String   @id @default(cuid())
  name        String
  description String?
  price       Float
  stock       Int      @default(0)
  imageUrl    String?
  isActive    Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  // Relations
  merchantId String
  merchant   User   @relation(fields: [merchantId], references: [id])
  orderItems OrderItem[]
  
  @@map("products")
}
```

### Order 모델
```prisma
model Order {
  id          String      @id @default(cuid())
  totalAmount Float
  status      OrderStatus @default(PENDING)
  pickupTime  DateTime?
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt

  // Relations
  customerId String
  customer   User        @relation(fields: [customerId], references: [id])
  items      OrderItem[]
  payment    Payment?
  
  @@map("orders")
}

enum OrderStatus {
  PENDING
  CONFIRMED
  COMPLETED
  CANCELLED
}
```

### OrderItem 모델
```prisma
model OrderItem {
  id       String @id @default(cuid())
  quantity Int
  price    Float

  // Relations
  orderId   String
  order     Order   @relation(fields: [orderId], references: [id])
  productId String
  product   Product @relation(fields: [productId], references: [id])
  
  @@map("order_items")
}
```

### Payment 모델
```prisma
model Payment {
  id              String        @id @default(cuid())
  amount          Float
  status          PaymentStatus @default(PENDING)
  paymentKey      String?       @unique
  transactionId   String?
  paymentMethod   String?
  approvedAt      DateTime?
  createdAt       DateTime      @default(now())
  updatedAt       DateTime      @updatedAt

  // Relations
  orderId String @unique
  order   Order  @relation(fields: [orderId], references: [id])
  
  @@map("payments")
}

enum PaymentStatus {
  PENDING
  COMPLETED
  FAILED
  CANCELLED
}
```

## 🔧 개발 환경 설정

### 환경 변수 (.env)
```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/deallive"

# JWT
JWT_SECRET="your-jwt-secret"
JWT_EXPIRES_IN="7d"

# Toss Payments
TOSS_CLIENT_KEY="your-toss-client-key"
TOSS_SECRET_KEY="your-toss-secret-key"

# Cloudinary (이미지 업로드)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# Frontend URL
FRONTEND_URL="http://localhost:3000"

# Backend URL
BACKEND_URL="http://localhost:3001"
```

### 개발 서버 실행
```bash
# Backend 실행
cd backend
npm install
npx prisma generate
npx prisma db push
npm run start:dev

# Frontend 실행
cd frontend
npm install
npm run dev
```

## 🚀 현재 구현된 핵심 기능

### 1. 사용자 인증 시스템
```typescript
// JWT 기반 인증
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { email: user.email, sub: user.id, userType: user.userType };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        userType: user.userType,
      },
    };
  }
}
```

### 2. 상품 관리 시스템
```typescript
// 상품 CRUD
@Controller('products')
@UseGuards(JwtAuthGuard)
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @UseGuards(MerchantGuard)
  async create(@Req() req, @Body() createProductDto: CreateProductDto) {
    return this.productsService.create(req.user.id, createProductDto);
  }

  @Get()
  async findAll(@Query() query: any) {
    return this.productsService.findAll(query);
  }

  @Put(':id')
  @UseGuards(MerchantGuard)
  async update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }
}
```

### 3. 주문 처리 시스템
```typescript
// 주문 생성 및 관리
@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(customerId: string, createOrderDto: CreateOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      // 재고 확인
      for (const item of createOrderDto.items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });
        
        if (!product || product.stock < item.quantity) {
          throw new BadRequestException('재고가 부족합니다');
        }
      }

      // 주문 생성
      const order = await tx.order.create({
        data: {
          customerId,
          totalAmount: createOrderDto.totalAmount,
          pickupTime: createOrderDto.pickupTime,
          items: {
            create: createOrderDto.items.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: { items: { include: { product: true } } },
      });

      // 재고 차감
      for (const item of createOrderDto.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return order;
    });
  }
}
```

### 4. 결제 시스템 (Toss Payments)
```typescript
// 결제 요청 및 승인
@Injectable()
export class PaymentsService {
  async requestPayment(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } } },
    });

    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        amount: order.totalAmount,
        status: 'PENDING',
      },
    });

    return {
      paymentId: payment.id,
      amount: payment.amount,
      orderId,
      orderName: `주문 #${orderId}`,
    };
  }

  async confirmPayment(paymentKey: string, orderId: string, amount: number) {
    // Toss Payments API 호출
    const response = await fetch('https://api.tosspayments.com/v1/payments/confirm', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(process.env.TOSS_SECRET_KEY + ':').toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        paymentKey,
        orderId,
        amount,
      }),
    });

    const result = await response.json();

    if (response.ok) {
      // 결제 성공 처리
      await this.prisma.payment.update({
        where: { orderId },
        data: {
          status: 'COMPLETED',
          paymentKey,
          transactionId: result.transactionKey,
          approvedAt: new Date(),
        },
      });

      await this.prisma.order.update({
        where: { id: orderId },
        data: { status: 'CONFIRMED' },
      });

      return { success: true, payment: result };
    } else {
      throw new BadRequestException('결제 승인에 실패했습니다');
    }
  }
}
```

### 5. 실시간 채팅 (Socket.IO)
```typescript
// 채팅 게이트웨이
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL,
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private readonly chatService: ChatService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; userId: string },
  ) {
    await client.join(data.roomId);
    client.emit('joined-room', { roomId: data.roomId });
  }

  @SubscribeMessage('send-message')
  async handleSendMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; message: string; userId: string },
  ) {
    // 메시지 저장 (추후 구현)
    // await this.chatService.saveMessage(data);

    // 룸의 모든 클라이언트에게 메시지 전송
    this.server.to(data.roomId).emit('receive-message', {
      message: data.message,
      userId: data.userId,
      timestamp: new Date(),
    });
  }
}
```
  type: 'chat' | 'system' | 'product',
  timestamp: Date
}

// 활동 로그 스키마
{
  _id: ObjectId,
  userId: String,
  action: String,
  metadata: Object,
  timestamp: Date
}
```

## 🚀 핵심 기능 구현 상세

### 1. 라이브 스트리밍 시작 (상인)
```typescript
// Frontend (React) - 동일
const startLiveStream = async () => {
  // 1. 미디어 스트림 획득
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { width: 1280, height: 720 },
    audio: true
  });

  // 2. WebRTC 연결
  const pc = new RTCPeerConnection(iceServers);
  stream.getTracks().forEach(track => {
    pc.addTrack(track, stream);
  });

  // 3. 시그널링 서버와 통신
  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);
  
  const response = await api.post('/live/start', {
    sdp: offer,
    title: liveTitle,
    products: selectedProducts
  });

  // 4. 스트림 키 저장
  setStreamKey(response.data.streamKey);
};

// Backend (NestJS)
@Controller('live')
@UseGuards(JwtAuthGuard)
export class LiveController {
  constructor(private readonly liveService: LiveService) {}

  @Post('start')
  @HttpCode(200)
  async startLive(
    @Req() req: Request,
    @Body() createLiveDto: CreateLiveDto
  ) {
    const merchantId = req.user.id;
    return this.liveService.startLive(merchantId, createLiveDto);
  }
}

// Live Service
@Injectable()
export class LiveService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationService: NotificationService
  ) {}

  async startLive(merchantId: string, createLiveDto: CreateLiveDto) {
    // 1. 라이브 세션 생성
    const session = await this.prisma.liveSession.create({
      data: {
        storeId: merchantId,
        title: createLiveDto.title,
        status: 'live',
        streamKey: this.generateStreamKey(),
        startedAt: new Date()
      }
    });

    // 2. 상품 등록
    await this.prisma.product.createMany({
      data: createLiveDto.products.map(p => ({
        ...p,
        liveSessionId: session.id
      }))
    });

    // 3. MediaSoup 룸 생성
    const router = await this.createRouter(session.streamKey);
    
    // 4. HLS 스트리밍 시작
    this.startHLSStream(session.streamKey);

    // 5. 푸시 알림 발송
    await this.notificationService.sendPushToFollowers(
      merchantId, 
      `${createLiveDto.title} 라이브가 시작되었습니다!`
    );

    return {
      sessionId: session.id,
      streamKey: session.streamKey,
      hlsUrl: `${CDN_URL}/live/${session.streamKey}/index.m3u8`
    };
  }
}
```

### 2. 실시간 주문 처리
```typescript
// Frontend - 고객 주문 - 동일
const placeOrder = async (products: Product[]) => {
  const order = await api.post('/orders', {
    liveSessionId,
    products,
    pickupTime
  });

  // Socket.io로 상인에게 실시간 알림
  socket.emit('new-order', {
    orderId: order.id,
    storeId,
    products
  });
};

// Backend - 주문 처리 (NestJS)
@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly paymentService: PaymentService
  ) {}

  @Post()
  @HttpCode(201)
  async createOrder(
    @Req() req: Request,
    @Body() createOrderDto: CreateOrderDto
  ) {
    const customerId = req.user.id;
    const order = await this.orderService.createOrder(customerId, createOrderDto);
    
    // 결제 URL 생성
    const paymentUrl = await this.paymentService.createPayment(order);
    
    return { order, paymentUrl };
  }
}

// Order Service
@Injectable()
export class OrderService {
  constructor(private readonly prisma: PrismaService) {}

  async createOrder(customerId: string, createOrderDto: CreateOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      // 1. 재고 확인 및 차감
      for (const item of createOrderDto.items) {
        const product = await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } }
        });
        
        if (product.stock < 0) {
          throw new BadRequestException(`${product.name} 재고 부족`);
        }
      }

      // 2. 주문 생성
      const order = await tx.order.create({
        data: {
          customerId,
          liveSessionId: createOrderDto.liveSessionId,
          items: createOrderDto.items,
          pickupTime: createOrderDto.pickupTime,
          totalAmount: this.calculateTotal(createOrderDto.items)
        }
      });

      return order;
    });
  }
}

// Payment Service
@Injectable()
export class PaymentService {
  async createPayment(order: Order) {
    const payment = await tossPayments.requestPayment({
      orderId: order.id,
      amount: order.totalAmount,
      orderName: `주문 #${order.id}`,
      successUrl: `${BASE_URL}/payment/success`,
      failUrl: `${BASE_URL}/payment/fail`
    });

    return payment.checkoutPage;
  }
}
```

### 3. 지역 기반 탐색
```typescript
// 가까운 라이브 찾기
app.get('/lives/nearby', async (req, res) => {
  const { lat, lng, radius = 3 } = req.query;

  const lives = await prisma.$queryRaw`
    SELECT 
      ls.*,
      s.name as store_name,
      s.category,
      ST_Distance_Sphere(
        point(s.longitude, s.latitude),
        point(${lng}, ${lat})
      ) as distance
    FROM live_sessions ls
    JOIN stores s ON ls.store_id = s.id
    WHERE 
      ls.status = 'live'
      AND ST_Distance_Sphere(
        point(s.longitude, s.latitude),
        point(${lng}, ${lat})
      ) <= ${radius * 1000}
    ORDER BY distance ASC
    LIMIT 20
  `;

  // Redis 캐싱
  await redis.setex(
    `nearby:${lat}:${lng}`,
    60,
    JSON.stringify(lives)
  );

  res.json(lives);
});
```

## 🔧 배포 및 인프라

### Docker Compose 설정
```yaml
version: '3.8'

services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl

  api:
    build: ./api
    environment:
      - DATABASE_URL=postgresql://user:pass@postgres/db
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

  media-server:
    build: ./media-server
    ports:
      - "3000:3000"
      - "40000-40100:40000-40100/udp"
    
  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=locallive
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data

  mongodb:
    image: mongo:6
    volumes:
      - mongo_data:/data/db

volumes:
  postgres_data:
  redis_data:
  mongo_data:
```

### CI/CD Pipeline (GitHub Actions)
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build and Push Docker Images
        run: |
          docker build -t locallive/api ./api
          docker build -t locallive/media ./media-server
          docker push locallive/api
          docker push locallive/media
      
      - name: Deploy to AWS ECS
        run: |
          aws ecs update-service \
            --cluster locallive-cluster \
            --service api-service \
            --force-new-deployment
```

## 📊 모니터링 및 분석

### 실시간 대시보드
- **Grafana**: 시스템 메트릭 시각화
- **Prometheus**: 메트릭 수집
- **ELK Stack**: 로그 분석
- **Sentry**: 에러 트래킹

### 핵심 지표 (KPI)
```javascript
// 실시간 모니터링 지표
const metrics = {
  business: {
    activeStreams: "현재 진행 중인 라이브 수",
    totalViewers: "전체 시청자 수",
    conversionRate: "시청 -> 구매 전환율",
    averageOrderValue: "평균 주문 금액"
  },
  technical: {
    streamLatency: "스트림 지연시간 (목표 < 3초)",
    apiResponseTime: "API 응답시간 (목표 < 200ms)",
    errorRate: "에러율 (목표 < 0.1%)",
    uptime: "서비스 가동률 (목표 > 99.9%)"
  }
};
```

## 🔐 보안 구현

### 인증/인가 (NestJS)
```typescript
// JWT 토큰 관리 (Auth Service)
@Injectable()
export class AuthService {
  constructor(private readonly jwtService: JwtService) {}

  generateTokens(userId: string, userType: string) {
    const accessToken = this.jwtService.sign(
      { userId, userType },
      { expiresIn: '15m', secret: process.env.JWT_SECRET }
    );
    
    const refreshToken = this.jwtService.sign(
      { userId, userType },
      { expiresIn: '7d', secret: process.env.REFRESH_SECRET }
    );
    
    return { accessToken, refreshToken };
  }
}

// Rate Limiting (NestJS Throttler)
@Module({
  imports: [
    ThrottlerModule.forRoot([{
      ttl: 900000, // 15분
      limit: 100, // 최대 100 요청
    }]),
  ],
})
export class AppModule {}

@Controller()
@UseGuards(ThrottlerGuard)
export class AppController {}

// Input Validation (DTO + class-validator)
export class CreateOrderDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @IsDate()
  @IsDateGreaterThan(new Date())
  pickupTime: Date;
}

export class OrderItemDto {
  @IsUUID()
  productId: string;

  @IsNumber()
  @Min(1)
  @Max(99)
  quantity: number;
}

// 커스텀 데코레이터
@Injectable()
export class IsDateGreaterThanConstraint implements ValidatorConstraintInterface {
  validate(value: Date, args: ValidationArguments) {
    const [minDate] = args.constraints;
    return value > minDate;
  }

  defaultMessage(args: ValidationArguments) {
    return '픽업 시간은 현재 시간보다 이후여야 합니다';
  }
}

export function IsDateGreaterThan(minDate: Date) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: {},
      constraints: [minDate],
      validator: IsDateGreaterThanConstraint,
    });
  };
}
```

### 결제 보안 (NestJS)
```typescript
// 결제 검증 Webhook (NestJS Controller)
@Controller('webhook')
export class WebhookController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly orderService: OrderService
  ) {}

  @Post('payment')
  @HttpCode(200)
  async handlePaymentWebhook(
    @Req() req: Request,
    @Headers('toss-signature') signature: string
  ) {
    // 토스페이먼츠 서명 검증
    const isValid = this.paymentService.verifyWebhookSignature(
      req.body,
      signature,
      process.env.TOSS_WEBHOOK_SECRET
    );
    
    if (!isValid) {
      throw new UnauthorizedException('Invalid signature');
    }
    
    const { orderId, status } = req.body;
    
    if (status === 'DONE') {
      await this.orderService.updateOrderPaymentStatus(orderId, 'completed');
      
      // 상인에게 알림
      await this.orderService.notifyMerchant(orderId, 'payment_completed');
    }
    
    return { success: true };
  }
}

// Payment Service
@Injectable()
export class PaymentService {
  verifyWebhookSignature(body: any, signature: string, secret: string): boolean {
    // 토스페이먼츠 서명 검증 로직
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(body))
      .digest('hex');
    
    return signature === expectedSignature;
  }
}

// Order Service
@Injectable()
export class OrderService {
  constructor(private readonly prisma: PrismaService) {}

  async updateOrderPaymentStatus(orderId: string, status: string) {
    await this.prisma.order.update({
      where: { id: orderId },
      data: { 
        paymentStatus: status,
        paidAt: new Date()
      }
    });
  }

  async notifyMerchant(orderId: string, eventType: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { store: true }
    });
    
    // WebSocket 또는 푸시 알림으로 상인에게 통지
    // this.webSocketService.notifyMerchant(order.store.userId, eventType, order);
  }
}
```

## 📱 PWA 최적화

### Service Worker
```javascript
// sw.js
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open('v1').then((cache) => {
      return cache.addAll([
        '/',
        '/static/css/main.css',
        '/static/js/main.js',
        '/offline.html'
      ]);
    })
  );
});

self.addEventListener('fetch', (event) => {
  // 네트워크 우선, 캐시 폴백 전략
  event.respondWith(
    fetch(event.request)
      .catch(() => caches.match(event.request))
      .then((response) => response || caches.match('/offline.html'))
  );
});

// Push 알림
self.addEventListener('push', (event) => {
  const data = event.data.json();
  
  self.registration.showNotification(data.title, {
    body: data.body,
    icon: '/icon-192.png',
    badge: '/badge-72.png',
    data: { url: data.url }
  });
});
```

### 성능 최적화
```javascript
// React 레이지 로딩
const LiveStream = lazy(() => import('./components/LiveStream'));
const OrderHistory = lazy(() => import('./components/OrderHistory'));

// 이미지 최적화
const OptimizedImage = ({ src, alt }) => {
  return (
    <picture>
      <source srcSet={`${src}?w=400&f=webp`} type="image/webp" />
      <source srcSet={`${src}?w=400`} type="image/jpeg" />
      <img 
        src={`${src}?w=400`} 
        alt={alt}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
};

// 무한 스크롤
const useLiveList = () => {
  return useInfiniteQuery({
    queryKey: ['lives'],
    queryFn: ({ pageParam = 0 }) => 
      api.get(`/lives?offset=${pageParam}`),
    getNextPageParam: (lastPage, pages) => 
      lastPage.hasMore ? pages.length * 20 : undefined
  });
};
```

## 🧪 테스트 전략

### 단위 테스트
```javascript
// Jest + Testing Library
describe('Order Service', () => {
  it('should calculate total correctly', () => {
    const items = [
      { price: 10000, quantity: 2, discount: 0.1 },
      { price: 5000, quantity: 1, discount: 0 }
    ];
    
    const total = calculateTotal(items);
    expect(total).toBe(23000); // (10000*2*0.9) + 5000
  });
  
  it('should validate pickup time', () => {
    const pastTime = new Date(Date.now() - 3600000);
    expect(() => validatePickupTime(pastTime)).toThrow();
  });
});
```

### E2E 테스트
```javascript
// Playwright
test('complete order flow', async ({ page }) => {
  // 1. 로그인
  await page.goto('/login');
  await page.fill('input[name="phone"]', '01012345678');
  await page.click('button[type="submit"]');
  
  // 2. 라이브 시청
  await page.goto('/live/abc123');
  await expect(page.locator('video')).toBeVisible();
  
  // 3. 상품 주문
  await page.click('[data-testid="add-to-cart"]');
  await page.click('[data-testid="checkout"]');
  
  // 4. 결제
  await page.selectOption('select[name="pickup-time"]', '18:00');
  await page.click('[data-testid="pay"]');
  
  // 5. 확인
  await expect(page).toHaveURL(/order-complete/);
});
```

## 📈 확장 계획

### Phase 1 (MVP - 1개월)
- 기본 라이브 스트리밍
- 간단한 주문 시스템
- 5개 상점 파일럿 테스트

### Phase 2 (2-3개월)
- AI 추천 시스템
- 리뷰/평점 기능
- 50개 상점 확대

### Phase 3 (4-6개월)
- 멀티 스트리밍 (인스타그램 연동)
- 가상 쇼호스트 AI
- B2B 대시보드
- 전국 확대

## 💰 예상 비용 (월)

| 항목 | 비용 | 설명 |
|-----|------|-----|
| AWS EC2 (3대) | $150 | t3.large 인스턴스 |
| RDS PostgreSQL | $50 | db.t3.micro |
| ElastiCache Redis | $30 | cache.t3.micro |
| S3 + CloudFront | $100 | 미디어 스토리지/CDN |
| MediaSoup 서버 | $200 | c5.xlarge (미디어 처리) |
| 도메인/SSL | $20 | |
| SMS 발송 | $50 | 알리고 (3000건) |
| 결제 수수료 | 변동 | 거래액의 2.9% |
| **총합** | **$600+** | 초기 운영 기준 |

## 🎯 성공 지표

### 기술 지표
- 동시 접속자 1,000명 처리
- 평균 응답시간 < 200ms
- 스트림 지연 < 3초
- 가동률 > 99.9%

### 비즈니스 지표
- MAU 10,000명 (6개월)
- 평균 전환율 15%
- 재구매율 40%
- 상점당 매출 증가 30%

## 🚦 리스크 관리

| 리스크 | 대응 방안 |
|--------|----------|
| 서버 과부하 | Auto-scaling, CDN 활용 |
| 결제 실패 | 다중 PG사 연동 |
| 낮은 상인 참여 | 초기 수수료 0%, 교육 지원 |
| 기술 장벽 | 간편 설정 마법사, 1:1 온보딩 |
| 경쟁 서비스 | 하이퍼로컬 특화, 커뮤니티 강화 |