import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import { join, dirname } from 'node:path';
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

const dataDir = join(process.cwd(), 'data');
const postsFile = join(dataDir, 'posts.json');

async function getPosts(): Promise<any[]> {
  try {
    const data = await readFile(postsFile, 'utf-8');
    return JSON.parse(data);
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

async function savePosts(posts: any[]) {
  await mkdir(dataDir, { recursive: true });
  const tempFile = join(dataDir, `posts.tmp.${randomUUID()}.json`);
  await writeFile(tempFile, JSON.stringify(posts, null, 2), 'utf-8');
  await rename(tempFile, postsFile);
}

app.use(express.json());
app.use(cookieParser());
app.use(session({
  secret: process.env['SESSION_SECRET'] || randomUUID(),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    path: '/',
    sameSite: 'strict',
    secure: process.env['NODE_ENV'] === 'production',
  }
}));

// API Routes
app.post('/api/auth/login', (req, res) => {
  const { password } = req.body;
  const adminPassword = process.env['ADMIN_PASSWORD'] || 'admin';
  if (password === adminPassword) {
    (req.session as any).authenticated = true;
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Invalid password' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid', { path: '/' });
    res.json({ success: true });
  });
});

app.get('/api/auth/check', (req, res) => {
  if ((req.session as any).authenticated) {
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Not authenticated' });
  }
});

app.use('/api/posts', (req, res, next) => {
  if (req.method !== 'GET' && !(req.session as any).authenticated) {
    res.status(401).json({ error: 'Not authenticated' });
    return;
  }
  next();
});

app.get('/api/posts', async (req, res) => {
  try {
    const posts = await getPosts();
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/posts', async (req, res) => {
  try {
    const posts = await getPosts();
    const newPost = { ...req.body, slug: req.body.slug || randomUUID() };
    posts.push(newPost);
    await savePosts(posts);
    res.status(201).json(newPost);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/posts/:slug', async (req, res) => {
  try {
    const posts = await getPosts();
    const post = posts.find((p: any) => p.slug === req.params.slug);
    if (post) {
      res.json(post);
    } else {
      res.status(404).json({ error: 'Post not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/posts/:slug', async (req, res) => {
  try {
    const posts = await getPosts();
    const index = posts.findIndex((p: any) => p.slug === req.params.slug);
    if (index !== -1) {
      posts[index] = { ...posts[index], ...req.body, slug: req.params.slug };
      await savePosts(posts);
      res.json(posts[index]);
    } else {
      res.status(404).json({ error: 'Post not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/posts/:slug', async (req, res) => {
  try {
    const posts = await getPosts();
    const index = posts.findIndex((p: any) => p.slug === req.params.slug);
    if (index !== -1) {
      posts.splice(index, 1);
      await savePosts(posts);
      res.status(204).send();
    } else {
      res.status(404).json({ error: 'Post not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
