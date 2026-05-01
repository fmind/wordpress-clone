import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine, isMainModule } from '@angular/ssr/node';
import express from 'express';
import { REQUEST } from '@angular/core';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import bootstrap from './main.server';
import fs from 'node:fs';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');
const indexHtml = join(serverDistFolder, 'index.server.html');

const app = express();
const commonEngine = new CommonEngine({ allowedHosts: ['localhost'] });

app.use(express.json());

const DATA_FILE = join(process.cwd(), 'data', 'posts.json');

const readPosts = () => {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
};

const writePosts = (posts: any[]) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2), 'utf-8');
};

const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const cookie = req.headers.cookie || '';
  if (cookie.includes('adminAuth=true')) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

app.post('/api/login', (req, res) => {
  const { password } = req.body;
  if (password && process.env['ADMIN_PASSWORD'] && password === process.env['ADMIN_PASSWORD']) {
    res.setHeader('Set-Cookie', 'adminAuth=true; Path=/');
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
});

app.post('/api/logout', (req, res) => {
  res.setHeader('Set-Cookie', 'adminAuth=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT');
  res.json({ success: true });
});

app.get('/api/posts', (req, res) => {
  const posts = readPosts();
  // Don't send the full markdown body to the list view to save bandwidth
  const summaries = posts.map((p: any) => ({
    slug: p.slug,
    title: p.title,
    date: p.date,
    excerpt: p.body.substring(0, 100) + (p.body.length > 100 ? '...' : '')
  }));
  res.json(summaries);
});

app.post('/api/posts', requireAdmin, (req, res) => {
  const posts = readPosts();
  const newPost = { ...req.body, date: new Date().toISOString() };
  posts.push(newPost);
  writePosts(posts);
  res.json(newPost);
});

app.get('/api/posts/:slug', (req, res) => {
  const posts = readPosts();
  const post = posts.find((p: any) => p.slug === req.params['slug']);
  if (post) {
    res.json(post);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.put('/api/posts/:slug', requireAdmin, (req, res) => {
  const posts = readPosts();
  const index = posts.findIndex((p: any) => p.slug === req.params['slug']);
  if (index !== -1) {
    posts[index] = { ...posts[index], ...req.body };
    writePosts(posts);
    res.json(posts[index]);
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});

app.delete('/api/posts/:slug', requireAdmin, (req, res) => {
  const posts = readPosts();
  const filtered = posts.filter((p: any) => p.slug !== req.params['slug']);
  writePosts(filtered);
  res.json({ success: true });
});

/**
 * Serve static files from /browser
 */
app.get(
  '*.*',
  express.static(browserDistFolder, {
    maxAge: '1y'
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
      providers: [
        { provide: APP_BASE_HREF, useValue: baseUrl },
        { provide: REQUEST, useValue: req }
      ],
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
