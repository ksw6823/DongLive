const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  try {
    console.log('데이터베이스에서 사용자 정보를 조회합니다...');
    
    // 모든 사용자 조회
    const users = await prisma.user.findMany({
      select: {
        id: true,
        phone: true,
        userType: true,
        createdAt: true,
        store: {
          select: {
            name: true,
            businessNumber: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`\n총 ${users.length}명의 사용자가 있습니다:`);
    console.log('========================================');
    
    if (users.length === 0) {
      console.log('데이터베이스에 사용자가 없습니다.');
      return;
    }
    
    users.forEach((user, index) => {
      console.log(`\n${index + 1}. 사용자 정보:`);
      console.log(`   ID: ${user.id}`);
      console.log(`   전화번호: ${user.phone}`);
      console.log(`   사용자 타입: ${user.userType}`);
      console.log(`   생성일: ${user.createdAt.toLocaleString('ko-KR')}`);
      
      if (user.store) {
        console.log(`   가게 이름: ${user.store.name}`);
        console.log(`   사업자 번호: ${user.store.businessNumber}`);
      } else {
        console.log('   가게 정보: 없음 (일반 고객)');
      }
    });
    
  } catch (error) {
    console.error('에러 발생:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();