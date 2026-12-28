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
- **AI Vision API:** Google Gemini 2.0 Flash (`generativelanguage.googleapis.com`)
- **Deployment Config:** `vercel.json`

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

Create a `.env.local` file in the project root:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

Start the dev server:

```bash
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production bundle |
| `npm run preview` | Preview production build locally |

---

## Security & Hygiene Notes

- **Client-side API key:** `src/App.jsx` currently calls the Gemini REST API directly from the browser using `VITE_GEMINI_API_KEY`. Move this call behind a backend/serverless proxy before deploying for public production users.
- **Repository cleanup:** `node_modules/` and a duplicate root `App.jsx` are currently tracked in git; consider removing them from version control so clones and CI builds remain lightweight.

---

## Author

**Danyal Yousafzai** — [GitHub](https://github.com/Danyal-Yousafzai) · [LinkedIn](https://www.linkedin.com/in/danyal-khan-yousafzai)
