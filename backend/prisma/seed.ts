import { PrismaClient, UserType, LiveSessionStatus, OrderStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 시드 데이터 생성 시작...');

  // 기존 데이터 삭제 (순서 중요: 관계에 따라 역순으로)
  await prisma.order.deleteMany();
  await prisma.liveSession.deleteMany();
  await prisma.product.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  // 사용자 데이터 생성
  const customerUser = await prisma.user.create({
    data: {
      phone: '01012345678',
      userType: UserType.customer,
    },
  });

  const merchantUser = await prisma.user.create({
    data: {
      phone: '01087654321',
      userType: UserType.merchant,
    },
  });

  console.log('✅ 사용자 데이터 생성 완료');

  // 상점 데이터 생성
  const store = await prisma.store.create({
    data: {
      userId: merchantUser.id,
      businessNumber: '123-45-67890',
      name: '패션라이브 스토어',
      address: '서울특별시 강남구 테헤란로 123',
      category: '패션',
    },
  });

  console.log('✅ 상점 데이터 생성 완료');

  // 상품 데이터 생성
  const products = await Promise.all([
    prisma.product.create({
      data: {
        storeId: store.id,
        name: '데일리 원피스',
        price: 39000,
        discountPrice: 35000,
        stock: 50,
        imageUrl: 'https://example.com/product1.jpg',
      },
    }),
    prisma.product.create({
      data: {
        storeId: store.id,
        name: '뷰티 세트',
        price: 25000,
        stock: 30,
        imageUrl: 'https://example.com/product2.jpg',
      },
    }),
    prisma.product.create({
      data: {
        storeId: store.id,
        name: '주말 특선 상품',
        price: 15000,
        discountPrice: 12000,
        stock: 100,
        imageUrl: 'https://example.com/product3.jpg',
      },
    }),
  ]);

  console.log('✅ 상품 데이터 생성 완료');

  // 라이브 세션 데이터 생성
  const liveSessions = await Promise.all([
    prisma.liveSession.create({
      data: {
        storeId: store.id,
        title: '패션 데일리룩 특별 라이브',
        status: LiveSessionStatus.scheduled,
        scheduledAt: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2시간 후
      },
    }),
    prisma.liveSession.create({
      data: {
        storeId: store.id,
        title: '뷰티 특가 할인 라이브',
        status: LiveSessionStatus.live,
        scheduledAt: new Date(),
        startedAt: new Date(),
        viewerPeak: 15,
      },
    }),
    prisma.liveSession.create({
      data: {
        storeId: store.id,
        title: '주말 특별 기획전',
        status: LiveSessionStatus.ended,
        scheduledAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1일 전
        startedAt: new Date(Date.now() - 23 * 60 * 60 * 1000),
        endedAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
        viewerPeak: 120,
      },
    }),
  ]);

  console.log('✅ 라이브 세션 데이터 생성 완료');

  // 주문 데이터 생성
  const order = await prisma.order.create({
    data: {
      customerId: customerUser.id,
      storeId: store.id,
      liveSessionId: liveSessions[2].id,
      totalAmount: 39000,
      pickupTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1일 후
      status: OrderStatus.completed,
      items: JSON.stringify([{
        productId: products[0].id,
        name: products[0].name,
        quantity: 1,
        price: 39000,
      }]),
    },
  });

  console.log('✅ 주문 데이터 생성 완료');
  console.log('🎉 모든 시드 데이터 생성 완료!');
  console.log(`\n📊 생성된 데이터:`);
  console.log(`- 사용자: ${customerUser.phone} (고객), ${merchantUser.phone} (상인)`);
  console.log(`- 상점: ${store.name}`);
  console.log(`- 상품: ${products.length}개`);
  console.log(`- 라이브 세션: ${liveSessions.length}개`);
  console.log(`- 주문: 1개`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });