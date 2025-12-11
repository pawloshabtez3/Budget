# Deploying to Vercel

These instructions deploy the Vite React frontend to Vercel. Firebase client services stay the same; any Cloud Functions (Gemini proxy) should continue to live in Firebase.

## Prerequisites
- Vercel account with GitHub access.
- Repo pushed to GitHub.
- Environment values ready (from Firebase console and Gemini key).
- Node 18+ locally (Vercel also runs Node 18 by default).

## Required environment variables
Set these in Vercel Project Settings → Environment Variables. Use the same values you use locally (e.g., in `.env.local`).
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_GEMINI_API_KEY`

## Vercel build settings (Dashboard)
1. Import project from GitHub in Vercel.
2. Framework preset: **Vite** (or set manually).
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add the environment variables above (at least in Production; add to Preview/Development if you use preview deployments).
6. Deploy. Vercel will install dependencies, run `npm run build`, and host `dist`.

## Deploy via Vercel CLI (optional)
1. Install CLI: `npm i -g vercel` (or `npx vercel`).
2. From repo root, run `vercel` to link and create the project. Choose Vite preset if prompted.
3. Push env vars from Vercel to local (optional): `vercel env pull .env.vercel`.
4. Deploy production: `vercel --prod` (uses `npm run build`, output `dist`).

## Notes
- Firebase Cloud Functions (e.g., Gemini proxy) are not deployed by Vercel. Keep deploying them with `firebase deploy --only functions` as needed.
- If you rely on Firebase Hosting for auth domains, keep the same authDomain in your env so Firebase Auth works on the Vercel domain.
- For preview branches, duplicate the env vars in the **Preview** environment so feature branches build correctly.
- After changing env vars, trigger a redeploy in Vercel so the new values are baked into the build.
