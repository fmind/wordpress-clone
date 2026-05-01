import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from './server';
import { writeFile, rm, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

describe('Express Server API', () => {
  const dataDir = resolve(process.cwd(), 'data');
  const dataPath = resolve(dataDir, 'posts.json');

  beforeAll(async () => {
    await mkdir(dataDir, { recursive: true });
  });

  afterAll(async () => {
    try {
      await rm(dataPath);
    } catch {}
  });

  it('GET /api/posts should return posts from json file', async () => {
    const mockPosts = [
      { slug: 'test-post', title: 'Test Post', excerpt: 'An excerpt', content: 'Content', date: '2023-10-01' }
    ];
    await writeFile(dataPath, JSON.stringify(mockPosts), 'utf8');

    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockPosts);
  });
});
