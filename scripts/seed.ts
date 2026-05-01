import fs from 'fs/promises';
import path from 'path';

const posts = [
  {
    id: 1,
    title: 'Getting Started with Node.js',
    content: 'Node.js is a powerful JavaScript runtime built on Chrome\'s V8 JavaScript engine...',
    author: 'Admin',
    date: new Date().toISOString()
  },
  {
    id: 2,
    title: 'The Power of TypeScript',
    content: 'TypeScript adds optional static typing to JavaScript, making it easier to build robust applications.',
    author: 'Admin',
    date: new Date().toISOString()
  },
  {
    id: 3,
    title: 'Benchmarking Web Frameworks',
    content: 'When choosing a framework, performance is often a key consideration. Here is a comparison...',
    author: 'Admin',
    date: new Date().toISOString()
  }
];

async function seed() {
  const dataDir = path.join(process.cwd(), 'data');
  const filePath = path.join(dataDir, 'posts.json');

  try {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(posts, null, 2), 'utf-8');
    console.log('Successfully seeded data/posts.json with 3 sample posts.');
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seed();
