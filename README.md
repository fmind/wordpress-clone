# wordpress-clone

A simple Node.js project.

## Getting Started

Follow these instructions to set up, run, and test the project.

### Environment Setup

Set the `ADMIN_PASSWORD` environment variable before running the server:

```sh
export ADMIN_PASSWORD="your_secure_password"
```

### Seeding Data

To populate the initial data with sample blog posts, run:

```sh
pnpm seed
```
This will generate a `data/posts.json` file.

### Running the Development Server

To start the server in development mode:

```sh
pnpm dev
```

### Building for Production

To build the project for production, run:

```sh
pnpm build
```

### Other Commands

- **Test:** `pnpm test`
- **Typecheck:** `pnpm typecheck`
- **Lint:** `pnpm lint`
