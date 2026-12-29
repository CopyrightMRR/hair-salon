# NOIR STUDIO

A responsive Ukrainian language hair salon website prototype built with React, TypeScript, Vite, Tailwind CSS, React Router, and Lucide React. Booking and callback requests are stored only in the visitor's browser with `localStorage`; they are not sent to salon staff. Google Pay is a visual simulation and does not process payments.

## Run locally

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

The build output is written to `dist/`.

## Deploy to GitHub Pages

1. Push this project to a GitHub repository on the `main` or `master` branch.
2. In the repository, open **Settings → Pages**.
3. Set **Build and deployment → Source** to **GitHub Actions**.
4. Push a commit to `main` or `master`, or start **Deploy to GitHub Pages** from the **Actions** tab.
5. After the workflow succeeds, open the Pages URL shown in the workflow deployment summary.

GitHub Pages must receive the generated `dist/` site. Do not publish the project source folder directly from the repository root: browsers cannot run the `.tsx` entry file in `src/`. The workflow builds the app and publishes the generated files automatically.

Vite derives the production base path from GitHub Actions' `GITHUB_REPOSITORY` value, and the app uses `HashRouter`, so repository subpaths work without a server rewrite. Local development and local builds use `/`. The deployment workflow builds `dist/` and publishes it with the official GitHub Pages actions.

## Browser storage

Appointments and callback requests live in the current browser's `localStorage`. Clearing browser storage removes them. No backend, database, or real payment provider is connected.
