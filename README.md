## OSCAR — One Stop Career Advisor

A premium, modern full-stack-ready career advisor app inspired by products like Notion, Duolingo, and ChatGPT.

### Tech stack

- **Frontend**: Next.js (App Router) + React + TypeScript
- **UI**: Tailwind CSS v4 (utility-first) + glassmorphism design system
- **Animations**: Framer Motion
- **Video**: YouTube search (server-side proxy) + in-app modal player via `react-youtube`

### Features

- **Dashboard**: welcome + quick stats + shortcuts
- **Chatbot (offline)**: ChatGPT-style UI backed by a local JSON knowledge base
- **Roadmap Generator (offline)**: timeline cards, checkboxes, progress bar (saved locally)
- **AI Interview (offline)**: avatar, timer, analyzing animation, score meter
- **Study Material**: videos/courses/articles + bookmarks
- **Focus Mode**: Pomodoro timer
- **Relax Mode**: quiz + memory game
- **Profile**: edit name + stats + bookmarks

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### YouTube API (optional)

Videos use a **server-side API route** so your key isn’t exposed to the browser.

1) Copy the example env file:

```bash
copy .env.local.example .env.local
```

2) Put your key in `.env.local`:

```txt
YOUTUBE_API_KEY=...
```

If you don’t set a key, the Study → Videos tab will show a helpful error message.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
