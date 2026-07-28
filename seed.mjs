import { writeFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

const seedData = [
  {
    id: '1',
    title: 'Hello World',
    slug: 'hello-world',
    content: 'Welcome to wp-mini. This is your first post!',
    createdAt: new Date().toISOString()
  }
];

async function seed() {
  const filePath = 'data/posts.json';
  try {
    await mkdir(dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(seedData, null, 2), 'utf8');
    console.log('Successfully seeded data/posts.json');
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
