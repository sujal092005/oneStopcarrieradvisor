# OSCAR — One Stop Career Advisor

OSCAR is a career workspace for students and early-career developers. After sign-in, a person picks a career path and then uses one app to chat with a career advisor, practice interviews, build a study roadmap, search sample jobs, check a resume, watch study videos, and take short focus or break sessions.

The interface is a glass-style dashboard built with Next.js. AI answers come from Google Gemini through server routes, so the Gemini key never ships to the browser. Sign-in uses Firebase Authentication.

Repository: [https://github.com/sujal092005/oneStopcarrieradvisor](https://github.com/sujal092005/oneStopcarrieradvisor)

## What you can do

| Area | Route | What it does |
| --- | --- | --- |
| Landing | `/` | Introduces OSCAR and links into onboarding or the chatbot. |
| Get started | `/get-started` | First step of onboarding. Marks the visit as started and sends the user to login. |
| Login | `/login` | Email and password sign-in or sign-up, plus Google sign-in. Password must be at least 6 characters. |
| Career | `/career` | Pick one path: Frontend, Backend, Full Stack, Data Analyst, Machine Learning Engineer, or UI/UX Designer. |
| Dashboard | `/dashboard` | Welcome view, local stats, and shortcuts into the main tools. |
| Chatbot | `/chatbot` | Career chat. Recent messages are sent to Gemini with a short OSCAR system prompt. A chat dock is also available on signed-in pages. |
| Interview | `/interview` | Practice questions with a timer, score, and Gemini feedback. Modes include HR, technical, and managerial. |
| Job search | `/jobs` | Browse the local job list. Filter by title, company, location, internship or full-time, and skills. Bookmark and mark jobs as applied. |
| Resume analyzer | `/resume-analyzer` | Upload a PDF or Word file, score keyword, section, and structure coverage against a local ATS keyword list, and compare the text with a sample role. |
| Study material | `/study` | Search YouTube from the server, play a video in a modal, and browse bundled courses and articles. Gemini can suggest a study focus for the chosen career. |
| Roadmap | `/roadmap` | Ask Gemini for a 5–8 step plan for the selected career and a duration between 4 and 52 weeks. Completed steps stay in the browser. |
| Focus mode | `/focus` | Pomodoro timer: 25 minutes of focus, then a 5 minute break. |
| Relax mode | `/relax` | A short quiz and a tic-tac-toe board (shown on the Memory tab). |
| Profile | `/profile` | Edit the display name and review stats and bookmarks saved on this browser. |

Signed-in pages share a sidebar, top bar, and theme toggle. The app layout sends anyone who has not finished onboarding back to `/get-started`, `/login`, or `/career`.

## Tech stack

- **App:** Next.js 16 (App Router, Turbopack in dev) and React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4, with a small set of glass cards, buttons, inputs, and modals
- **Motion:** Framer Motion
- **Icons:** Lucide
- **Auth:** Firebase Authentication (email/password and Google)
- **AI:** Google Gemini `gemini-1.5-flash`, called only from Next.js route handlers
- **Video:** YouTube Data API v3 search, proxied by a route handler, and `react-youtube` for playback
- **Theme:** `next-themes` (light and dark)
- **Optional API process:** Express 5 server in `server/` with CORS and a health check. The Next.js app does not call it today.

## Project layout

```text
oscarreact/
├── src/app/                  # Pages and route handlers
│   ├── page.tsx              # Landing
│   ├── get-started/          # Onboarding intro
│   ├── login/                # Firebase auth
│   ├── career/               # Career picker
│   ├── (app)/                # Signed-in screens
│   └── api/
│       ├── ai/chat/          # POST career chat
│       ├── ai/interview/     # POST answer feedback
│       ├── ai/roadmap/       # POST roadmap JSON
│       ├── ai/study/         # POST study suggestions
│       └── youtube/search/   # GET video search
├── src/components/           # Shell, chat, interview, study, and UI pieces
├── src/data/                 # Local JSON: jobs, ATS keywords, quiz, roadmaps, study items, interview questions, chatbot notes
├── src/hooks/                # Browser state for user, stats, bookmarks, and onboarding
├── src/lib/firebase.ts       # Firebase client setup
├── src/utils/                # localStorage helper and className merge
├── public/                   # Static SVG assets
├── server/                   # Optional Express process (port 5050)
├── .env.local.example        # Env template with placeholders only
└── package.json
```

## Requirements

- Node.js 20 or newer
- npm
- A Firebase project with Email/Password auth enabled. Turn on Google sign-in only if you want that button.
- A Gemini API key for chat, interview feedback, roadmaps, and study suggestions
- A YouTube Data API v3 key for the Study videos tab

The app still opens without those keys. Login shows a Firebase setup error until the Firebase values are real, and the AI and YouTube screens return a clear error until their keys are set.

## Run it locally

```bash
npm install
copy .env.local.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run lint
npm run build
npm start
```

`npm start` serves the production build and is separate from `npm run dev`.

Optional Express process, from the `server` folder:

```bash
cd server
npm install
npm run dev
```

That listens on [http://localhost:5050](http://localhost:5050). `GET /health` returns `{ "ok": true, "name": "oscar-server" }`. `GET /api/ping` returns a pong payload. Set `PORT` if you need another port.

## Environment variables

Copy `.env.local.example` to `.env.local` and replace every placeholder. Do not commit `.env.local`. Git ignores `.env*` files and keeps only the example file.

| Variable | Where it is used |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web config. These `NEXT_PUBLIC_` values are visible in the browser because Firebase client auth requires them. |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase web config |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase web config |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase web config |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase web config |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web config |
| `GEMINI_API_KEY` | Server only. Chat, interview, roadmap, and study routes. |
| `YOUTUBE_API_KEY` | Server only. YouTube search route. |

There is no built-in demo account. Create one on `/login` with any email and a password of at least 6 characters, or use Google if that provider is enabled in Firebase.

## How a session works

1. `/get-started` saves `started: true`.
2. `/login` creates or signs in a Firebase user, then saves the name and email locally and marks `loggedIn: true`.
3. `/career` saves the chosen career and opens `/dashboard`.
4. Later visits to signed-in routes skip those steps when the same browser still has that onboarding record.

OSCAR does not use a database. Progress lives in `localStorage` on that browser:

| Key | Contents |
| --- | --- |
| `oscar.onboarding.v1` | Started, logged in, name, email, career |
| `oscar.user.v1` | Display profile |
| `oscar.stats.v1` | Local activity stats |
| `oscar.bookmarks.v1` | Saved study items |
| `oscar.chat.v1` | Chat transcript |
| `oscar.roadmap.v1:<career>:<weeks>` | Checklist progress for one roadmap |
| `oscar.interview.session.v1` | Current interview session |
| `oscar.interview.history.v1` | Past interview results |

Clearing site data resets the workspace even if the Firebase account still exists.

## API routes

All of these live inside the Next.js app.

### `POST /api/ai/chat`

Body: `{ "message": "string", "history": [{ "role": "user" | "assistant", "text": "string" }] }`

Uses the last 6 history items. Asks Gemini to answer as a short, practical career advisor. Returns the reply text.

### `POST /api/ai/interview`

Body: `{ "question": "string", "answer": "string", "roleMode": "hr" | "technical" | "managerial", "score": 0 }`

Asks Gemini for JSON with `feedback`, `followUp`, `strengths`, and `improvements`.

### `POST /api/ai/roadmap`

Body: `{ "career": "string", "durationWeeks": 12 }`

`durationWeeks` is clamped to 4–52. Asks Gemini for JSON: a title and 5–8 steps, each with a title and detail.

### `POST /api/ai/study`

Body: `{ "career": "string", "tab": "videos" | "courses" | "articles" }`

Asks Gemini for JSON: `summary`, `videoQuery`, `courseFocus`, and `articleFocus`.

### `GET /api/youtube/search?q=react&max=8`

Searches YouTube for videos. `max` is limited to 1–20 and defaults to 8. Returns video id, title, channel, and thumbnail. The Study page plays the chosen video in a modal.

## Local data

These files are the offline content. They are safe to edit.

- `src/data/jobs.json` — sample job listings
- `src/data/ats-keywords.json` — keywords and expected sections for the resume score
- `src/data/interview-questions.json` — practice questions
- `src/data/roadmaps.json` — bundled roadmap content
- `src/data/study-material.json` — courses, articles, and default video queries
- `src/data/relax-quiz.json` — relax-mode quiz
- `src/data/chatbot-kb.json` — local career notes used alongside the chat UI

Job bookmarks and “applied” marks on the Job Search page are kept in component state for the current visit. Resume analysis runs in the browser from the uploaded file text and the local keyword list. It is a practice scorer, not a parser that reconstructs a PDF layout.

## Showing the project

For a live demo, sign in once before the call and leave the browser on `/`. Then walk through Dashboard, one chatbot question, one roadmap, one interview answer, and one study search. Mention that Gemini and YouTube keys stay on the server, and that progress is stored in the browser.

To let someone else open the source, send the GitHub link above. To let them click a running app, deploy the Next.js app (Vercel is a direct fit) and set the same environment variables in the host. Do not put real keys in the repository.

## What is not in git

- `.env.local` and any real API keys
- `node_modules`
- `.next` build output

After cloning, run `npm install` and create `.env.local` from the example file.
