# XpertLab Career Booster — Developer Guide

Trainee (student) portal: login, a 6-step registration wizard, dashboard, exercises, exams, feedback and profile.
Stack: React 18 + Vite + TypeScript, shadcn-ui (Radix) + Tailwind, react-hook-form + Zod, axios.
Every source file starts with a short header comment, and the main functions have a short comment above them, so read those as you go.

## Run it

```sh
npm i
cp .env.sample .env.development   # fill in the values below
npm run dev          # dev mode  (.env.development)
npm run prod         # dev server with .env.production
npm run build:prod   # production build
npm test             # vitest
```

Required env vars: `VITE_APP_API_URL` (API base), `VITE_APP_API_TOKEN` (public token), `VITE_APP_ENCRYPT_KEY` (must match the backend).

## Folder map

| Path | What's there |
|---|---|
| `src/App.tsx` | Providers and all routes |
| `src/components/auth/RouteGuards.tsx` | `PublicRoute` / `PrivateRoute` |
| `src/components/layout/MainLayout.tsx` | Sidebar/navbar shell for logged-in pages, logout |
| `src/components/` | Shared widgets (popups, backgrounds, lightbox) |
| `src/components/ui/` | Generated shadcn components. Don't edit them by hand |
| `src/utils/ApiHelper.tsx` | axios wrappers: `getData`, `postData`, `putData`, `patchData`, `deleteData`, `postDataNoAccess` |
| `src/utils/reusable.ts` | Encryption, cookie encode/decode, URL data helpers, common UI helpers |
| `src/utils/CookieComponent.ts` / `idbStore.ts` | Cookie and IndexedDB storage |
| `src/pages/<feature>/` | One folder per screen (auth, dashboard, exercise, exam, feedeback, myprofile, …) |

## Routing and auth

- Public pages (`/`, `/login`, `/register`) and private pages (`/dashboard`, `/exercises/*`, `/exam/*`, `/feedback`, `/profile`) are wrapped in route guards. Private pages render inside `MainLayout`.
- Login (`trainee/auth/login`) stores the encrypted cookies `token` and `traineeId`. The guards only check that `traineeId` exists.
- If the trainee's registration is incomplete, Login redirects to `/register?data=<encrypted progress>` so they continue at the first unfinished step.
- When an API response decrypts to status 401 or 403, the app clears cookies and sessionStorage and reloads, which sends the user back to `/login`. Logout only clears data in the browser; it makes no API call.

## API and encryption

- Every request goes to `VITE_APP_API_URL + path`, with the headers `x-authorization` (public token) and `x-token` (user token).
- The `elevel` header sets how much of the request body is encrypted: 0 = nothing, 1 = values only, 2 = keys and values, 3 = keys only. Login uses 0 and registration uses 2. Responses are decrypted according to the server's `x-elevel` header. FormData is never encrypted.
- Pages pass ids to each other in an encrypted `?data=` query param (`encryptUrlData` / `decryptUrlData`), not in router state.
- Check both `response.status` and `response.data.status`. A helper returns `undefined` on a network error.

## Feature flows

- **Registration** (`/register`): six steps (Personal → Location → Guardians → Education → Course → Documents) share one react-hook-form instance. Each step exposes `save()` through a ref, validates its own Zod schema and saves to its own `trainee/*/save` endpoint. Step 1 creates the `traineeId`. Files upload as soon as they are picked.
- **Dashboard** (`/dashboard`): shows the profile-completion chips, which link to `/profile?tab=…`, attendance and progress (`dashboard/analysis`), the course carousel, and a monthly calendar.
- **Exercises**: technologies → exercise list → detail, where the trainee requests approval (NOT_SENT → PENDING → APPROVED).
- **Exams**: `/exam` → `/exam/details` → `/exam/result`.
  - An intro tour runs before the timer starts. The timer is based on the server's `startedAt`, so it survives a page refresh.
  - Each answer is saved on "Save & Next". When time runs out, only answers already saved count.
  - Leaving the window or navigating away counts as a strike, and three strikes end the exam.
- **Profile** (`/profile?tab=<Tab>`): Personal, Location, Guardian and Education are editable. Course, Documents and Fee History are read-only. The components are separate copies of the ones in `pages/auth/register/`.

## Gotchas

- `App.tsx` silences `console.log`, `console.warn` and `console.error`. Comment that line out while debugging.
- `App.tsx` imports pages under swapped names: `ExerciseTechnologyList` is imported as `ExerciseList`, and `ExerciseList` as `SubExerciseList`.
- Unused or legacy files: `utils/reusableOld.ts`, `components/AnimatedBackground copy.tsx`, `components/NavLink.tsx` and `pages/exam/ExamOld.tsx`.
- `ChangeTitle()` in `reusable.ts` is a hook, so call it only at the top level of a component.

---

# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
