import fs from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'data');
const postsFilePath = path.join(dataDir, 'posts.json');

const samplePosts = [
  {
    id: '1',
    title: 'Hello World',
    content: 'Welcome to WordPress Clone!',
    author: 'Admin',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Second Post',
    content: 'This is another sample post.',
    author: 'Editor',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
];

function seed() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  fs.writeFileSync(postsFilePath, JSON.stringify(samplePosts, null, 2));
  console.log('Successfully seeded data/posts.json with sample data.');
}

seed();
