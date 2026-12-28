# SplitEasy

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=000000)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=FFFFFF)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=FFFFFF)](https://tailwindcss.com/)

A lightweight bill-splitting web app built with **React**, **Vite**, and **Tailwind CSS**. Upload or capture a photo of a bill (tailored for Pakistani `Rs.` / `PKR` bills) to automatically extract the total payable amount using **Google Gemini 2.0 Flash Vision**, split it evenly across participants, and copy a **WhatsApp-ready** summary.

---

## Features

- **Bill Photo Total Extraction:** Encodes uploaded bill images and extracts the payable total via Gemini 2.0 Flash (`gemini-2.0-flash-exp`), ignoring distractor values such as meter readings or account numbers.
- **Manual Fallback:** Seamlessly lets users enter the bill total manually if the API returns `MANUAL` or cannot parse the image.
- **Even Bill Splitting:** Calculates per-person cost (`Rs.`) for any headcount.
- **WhatsApp-Ready Sharing:** One-click copy formats the total, headcount, and per-person share for easy pasting into group chats.

---

## Tech Stack

- **Frontend:** React 18, Vite 5, Tailwind CSS 3, PostCSS
- **Serverless Proxy:** Vercel Function (`api/extract-bill.js`)
- **AI Vision API:** Google Gemini 2.0 Flash (`generativelanguage.googleapis.com`)

---

## Local Development

### Prerequisites

- **Node.js 18+** and **npm**
- A [Google AI Studio (Gemini) API key](https://aistudio.google.com/)

### Setup

```bash
git clone https://github.com/Danyal-Yousafzai/split-easy.git
cd split-easy
npm install
```

Copy `.env.example` to `.env.local` and set your server-side Gemini API key (never prefixed with `VITE_`):

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the frontend and serverless `/api/extract-bill` route locally using the Vercel CLI (`vercel dev`), or run `npm run dev` for UI-only development (with manual amount entry).

### Deployment (Vercel)

1. Import `Danyal-Yousafzai/split-easy` on Vercel.
2. Add **`GEMINI_API_KEY`** in **Settings → Environment Variables**.
3. Deploy — `api/extract-bill.js` runs as a serverless function so your API key stays off the client.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server (UI only) |
| `npm run build` | Build production bundle |
| `npm run preview` | Preview production build locally |

---

## Author

**Danyal Yousafzai** — [GitHub](https://github.com/Danyal-Yousafzai) · [LinkedIn](https://www.linkedin.com/in/danyal-khan-yousafzai)
