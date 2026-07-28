import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine, isMainModule } from '@angular/ssr/node';
import express from 'express';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import bootstrap from './main.server';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');
const indexHtml = join(serverDistFolder, 'index.server.html');

const app = express();
const commonEngine = new CommonEngine();

app.get('/api/posts', async (req, res) => {
  try {
    const data = await readFile('data/posts.json', 'utf8');
    res.json(JSON.parse(data));
  } catch {
    res.json([]);
  }
});

app.get('/api/posts/:slug', async (req, res) => {
  try {
    const data = await readFile('data/posts.json', 'utf8');
    const posts = JSON.parse(data);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const post = posts.find((p: any) => p.slug === req.params.slug);
    if (post) {
      res.json(post);
    } else {
      res.status(404).json({ error: 'Post not found' });
    }
  } catch {
    res.status(404).json({ error: 'Post not found' });
  }
});

app.get('/admin', (req, res) => {
  const authHeader = req.headers.authorization;
  const expectedPassword = process.env['ADMIN_PASSWORD'];

  if (expectedPassword && authHeader === `Bearer ${expectedPassword}`) {
    res.send('Admin area');
  } else {
    res.status(401).send('Unauthorized');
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
