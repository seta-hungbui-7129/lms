import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const p1 = await prisma.parent.create({
    data: { name: 'Parent One', phone: '1234567890', email: 'p1@example.com' }
  });
  const p2 = await prisma.parent.create({
    data: { name: 'Parent Two', phone: '0987654321', email: 'p2@example.com' }
  });

  const s1 = await prisma.student.create({
    data: { name: 'Student One', dob: new Date('2010-01-01'), gender: 'Male', current_grade: '5th', parentId: p1.id }
  });
  const s2 = await prisma.student.create({
    data: { name: 'Student Two', dob: new Date('2012-05-10'), gender: 'Female', current_grade: '3rd', parentId: p1.id }
  });
  const s3 = await prisma.student.create({
    data: { name: 'Student Three', dob: new Date('2009-11-20'), gender: 'Male', current_grade: '6th', parentId: p2.id }
  });

  await prisma.class.create({
    data: { name: 'Math 101', subject: 'Math', day_of_week: 'Monday', time_slot: '10:00-11:00', teacher_name: 'Mr. Smith', max_students: 10 }
  });
  await prisma.class.create({
    data: { name: 'Science 202', subject: 'Science', day_of_week: 'Tuesday', time_slot: '14:00-15:00', teacher_name: 'Mrs. Johnson', max_students: 5 }
  });
  await prisma.class.create({
    data: { name: 'Art 303', subject: 'Art', day_of_week: 'Wednesday', time_slot: '09:00-10:00', teacher_name: 'Ms. Davis', max_students: 8 }
  });

  const students = await prisma.student.findMany();
  for (const s of students) {
    await prisma.subscription.create({
      data: {
        studentId: s.id,
        package_name: 'Premium Plan (100 classes)',
        start_date: new Date('2020-01-01'),
        end_date: new Date('2030-01-01'),
        total_sessions: 100,
        used_sessions: 0
      }
    });
  }

  console.log('Database seeded successfully with subscriptions');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
