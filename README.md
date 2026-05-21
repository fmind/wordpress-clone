# WordPress Clone

This is a simplified clone of WordPress built with Node.js and TypeScript.

## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/fmind/wordpress-clone.git
   cd wordpress-clone
   ```
2. Install dependencies:
   ```bash
   pnpm install
   ```

## Environment Variables

You need to set up the following environment variables for the application to run properly. You can create a `.env` file in the root directory:

```env
ADMIN_PASSWORD=your_secure_password_here
```

- `ADMIN_PASSWORD`: Used to authenticate the admin user for accessing restricted areas or actions.

## Development Commands

We provide several commands to help you develop and test the application:

- **Lint code**:
  ```bash
  pnpm lint
  ```
  Runs ESLint to check for code style issues and potential bugs.

- **Typecheck**:
  ```bash
  pnpm typecheck
  ```
  Runs TypeScript compiler checks without emitting files.

- **Run tests**:
  ```bash
  pnpm test
  ```
  Runs the unit test suite using Vitest.

- **Seed initial data**:
  ```bash
  pnpm seed
  ```
  Populates `data/posts.json` with sample initial data for development and testing.
