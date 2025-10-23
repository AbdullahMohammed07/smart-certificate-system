import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    let event = await prisma.event.findFirst();

    if (!event) {
      event = await prisma.event.create({
        data: {
          name: 'Test Event',
          date: new Date(),
          type: 'training',
          description: 'A test event for certificate verification',
        },
      });
      console.log(`Created new event: ${event.name}`);
    }

    const attendee = await prisma.attendee.upsert({
      where: { eventId_email: { eventId: event.id, email: 'ahmed@example.com' } },
      update: { name: 'أحمد محمد علي', verified: false },
      create: {
        email: 'ahmed@example.com',
        name: 'أحمد محمد علي',
        eventId: event.id,
        verified: false,
      },
    });

    console.log(`Upserted attendee: ${attendee.name} (${attendee.email})`);
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
