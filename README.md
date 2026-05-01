# wp-mini

A small Angular SSR WordPress clone using Angular 19 and Tailwind CSS.

## Getting Started

First, make sure dependencies are installed:
```bash
pnpm install
```

## Running Dev Server
Run the Angular development server:
```bash
pnpm start
```
Go to `http://localhost:4200` to view the app.

## Building
To build for production:
```bash
pnpm build
```

The output will be in `dist/wp-mini`. You can run the SSR server with:
```bash
pnpm serve:ssr:wp-mini
```

## Seeding Posts
Posts are stored in `data/posts.json` as JSON.
You can edit this file directly or login to the `/admin` UI using the hardcoded environment variable `ADMIN_PASSWORD` to create, edit, or delete posts.

For example, to run dev with a password:
```bash
ADMIN_PASSWORD=secret pnpm start
```
