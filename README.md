# wp-mini

A minimalist blogging application built with Angular 19 Server-Side Rendering (SSR) and Tailwind CSS 3.

## Development server

To start a local development server, run:

```bash
pnpm start
```
or
```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Building

To build the project for production, run:

```bash
pnpm build
```
or
```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Data Persistence & Seeding

Posts persist to `data/posts.json` on disk. A small script is included to quickly seed dummy data into this file.

To seed the initial posts, run:

```bash
node seed.mjs
```

Or you can manually start with an empty array in the file:
```json
[]
```

## Running unit tests

To execute unit tests using Vitest, run:

```bash
pnpm test
```
