import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create test user
  const hashedPassword = await hash('password123', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test User',
      password: hashedPassword,
      preferences: {
        theme: 'dark',
        fontSize: 16,
        keyboardLayout: 'qwerty',
        showHints: true,
        soundOn: true,
      },
    },
  });

  console.log(`✅ Created test user: ${user.email}`);

  // Create sample exercises
  const exercises = [
    {
      title: 'Basic Typing',
      description: 'Practice typing with common words',
      content: 'The quick brown fox jumps over the lazy dog. This sentence contains all the letters in the English alphabet. Practice typing it to improve your speed and accuracy.',
      difficulty: 1,
      tags: ['beginner', 'alphabet'],
      isPublic: true,
    },
    {
      title: 'Programming Keywords',
      description: 'Practice typing common programming keywords',
      content: 'function if else while for return class import export const let var async await try catch throw new this',
      difficulty: 2,
      tags: ['programming', 'intermediate'],
      isPublic: true,
    },
    {
      title: 'Advanced Typing Challenge',
      description: 'A longer passage to test your typing endurance',
      content: 'The ability to type quickly and accurately is an essential skill in today\'s digital world. Whether you\'re writing code, composing emails, or chatting with friends, being able to type without looking at the keyboard can save you a significant amount of time. This exercise is designed to help you improve your touch typing skills by providing a longer passage to practice with. Focus on maintaining a steady rhythm and keeping your eyes on the screen rather than your fingers.',
      difficulty: 3,
      tags: ['advanced', 'endurance'],
      isPublic: true,
    },
  ];

  for (const exercise of exercises) {
    await prisma.exercise.upsert({
      where: { title: exercise.title },
      update: {},
      create: exercise,
    });
  }

  console.log('✅ Created sample exercises');

  // Create sample typing scores
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  for (let i = 0; i < 30; i++) {
    const date = new Date(thirtyDaysAgo);
    date.setDate(date.getDate() + i);
    
    // Random WPM between 30 and 80
    const wpm = Math.floor(Math.random() * 50) + 30;
    // Random accuracy between 80% and 100%
    const accuracy = Math.floor(Math.random() * 20) + 80;
    
    await prisma.typingScore.create({
      data: {
        userId: user.id,
        wpm,
        accuracy,
        errorRate: 100 - accuracy,
        sessionLength: Math.floor(Math.random() * 300) + 60, // 1-5 minutes
        textLength: wpm * 5, // Approximate characters per word
        timestamp: date,
      },
    });
  }

  console.log('✅ Created sample typing scores');
  console.log('\n🌱 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
