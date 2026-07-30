import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine, isMainModule } from '@angular/ssr/node';
import express from 'express';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import bootstrap from './main.server';
import { promises as fs } from 'node:fs';
import cookieParser from 'cookie-parser';
import * as crypto from 'node:crypto';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');
const indexHtml = join(serverDistFolder, 'index.server.html');

const app = express();
const commonEngine = new CommonEngine();

app.use(express.json());
app.use(cookieParser());

const POSTS_FILE = join(process.cwd(), 'data', 'posts.json');

async function readPosts() {
  try {
    const data = await fs.readFile(POSTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err: any) {
    if (err.code === 'ENOENT') {
      return [];
    }
    throw err;
  }
}

async function writePosts(posts: any[]) {
  const tmpFile = `${POSTS_FILE}.tmp.${crypto.randomBytes(4).toString('hex')}`;
  await fs.writeFile(tmpFile, JSON.stringify(posts, null, 2), 'utf-8');
  await fs.rename(tmpFile, POSTS_FILE);
}

const authMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const adminPassword = process.env['ADMIN_PASSWORD'] || 'admin'; // fallback for dev
  const cookiePassword = req.cookies['auth_token'];
  if (cookiePassword === adminPassword) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

app.post('/api/login', (req, res) => {
  const { password } = req.body;
  const adminPassword = process.env['ADMIN_PASSWORD'] || 'admin';
  if (password === adminPassword) {
    res.cookie('auth_token', password, { httpOnly: true, secure: process.env['NODE_ENV'] === 'production' });
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Invalid password' });
  }
});

app.post('/api/logout', (req, res) => {
  res.clearCookie('auth_token');
  res.json({ success: true });
});

app.get('/api/posts', async (req, res) => {
  try {
    const posts = await readPosts();
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: 'Failed to read posts' });
  }
});

app.get('/api/posts/:slug', async (req, res) => {
  try {
    const posts = await readPosts();
    const post = posts.find((p: any) => p.slug === req.params['slug']);
    if (post) {
      res.json(post);
    } else {
      res.status(404).json({ error: 'Post not found' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to read post' });
  }
});

app.post('/api/posts', authMiddleware, async (req, res) => {
  try {
    const { slug, title, body } = req.body;
    const posts = await readPosts();
    if (posts.some((p: any) => p.slug === slug)) {
      res.status(400).json({ error: 'Slug already exists' });
      return;
    }
    const newPost = { slug, title, body };
    posts.push(newPost);
    await writePosts(posts);
    res.status(201).json(newPost);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create post' });
  }
});

app.put('/api/posts/:slug', authMiddleware, async (req, res) => {
  try {
    const { title, body } = req.body;
    const posts = await readPosts();
    const index = posts.findIndex((p: any) => p.slug === req.params['slug']);
    if (index !== -1) {
      posts[index] = { ...posts[index], title, body };
      await writePosts(posts);
      res.json(posts[index]);
    } else {
      res.status(404).json({ error: 'Post not found' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to update post' });
  }
});

app.delete('/api/posts/:slug', authMiddleware, async (req, res) => {
  try {
    let posts = await readPosts();
    const initialLength = posts.length;
    posts = posts.filter((p: any) => p.slug !== req.params['slug']);
    if (posts.length !== initialLength) {
      await writePosts(posts);
      res.json({ success: true });
    } else {
      res.status(404).json({ error: 'Post not found' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete post' });
  }
});


/**
 * Serve static files from /browser
 */
app.get(
  '**',
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: 'index.html'
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.get('**', (req, res, next) => {
  const { protocol, originalUrl, baseUrl, headers } = req;

  commonEngine
    .render({
      bootstrap,
      documentFilePath: indexHtml,
      url: `${protocol}://${headers.host}${originalUrl}`,
      publicPath: browserDistFolder,
      providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
    })
    .then((html) => res.send(html))
    .catch((err) => next(err));
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export default app;
