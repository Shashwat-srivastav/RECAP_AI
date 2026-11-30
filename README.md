<div align="center">
<!-- <img width="1200" height="475" alt="RECAP_AI Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" /> -->

# 📅 RECAP_AI

**Turn your year into a ready-to-post Instagram carousel**

[![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react&logoColor=white)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CDN-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[Live Demo](https://shashwat-srivastav.github.io/RECAP_AI/) • [Report Bug](https://github.com/Shashwat-srivastav/RECAP_AI/issues) • [Request Feature](https://github.com/Shashwat-srivastav/RECAP_AI/issues)

</div>

---

## 🌟 Overview

**RECAP_AI** turns your year into a shareable, Instagram-ready carousel. You run one prompt in the AI chat you already use (ChatGPT, Claude or Gemini), paste its reply, pick a look, and download your slides.

The prompt asks the AI for an **honest but modest** recap: real wins stated plainly, setbacks framed as lessons, no hype and no invented achievements. Everything after that happens **in your browser**. Nothing is uploaded, and there's no account or API key.

### ✨ Key Features

- 🧭 **4 simple steps:** copy the prompt, paste the reply, pick a look, then download and share. Progress survives a refresh, and the browser's Back button works.
- 📋 **One-tap prompt:** copy it, or jump straight to ChatGPT, Claude or Gemini.
- 🔍 **Smart paste check:** shows what it found ("5 wins, 4 timeline periods…"), rejects text that isn't a recap, and fixes common copy problems (code fences, smart quotes, trailing commas, ChatGPT backslash escapes).
- 🎨 **23 themes:** 19 Instagram carousels and 4 single-page layouts.
- 💡 **Recommended for you:** the three best-matching themes, each with the reason it was picked (e.g. *Mentions "research", "paper"* or *High Ambition (96)*). Every card is a live preview of *your* recap.
- 🏆 **Story-driven slides:** cover, evolution, highlights (wins), timeline, challenges, stats, mindset, strengths & growth edges, and a finale.
- 📐 **Never overflows:** long text shrinks to fit each slide, and long sections continue on "(cont.)" slides.
- 📲 **Export your way:**
  - Sizes: Instagram post (4:5, no cropping), Story (9:16), or the original slide size.
  - Formats: PNG images (zip) or PDF.
  - On phones, *Share to Instagram / Photos* opens the share menu.
- 🔗 **Short, personal share links:** e.g. `recap-links.…workers.dev/your-name-2026`, from RECAP_AI's own link shortener ([`shortener/`](shortener/README.md)). Pick your name, see whether it's available as you type, and delete the link anytime from your device. Without the shortener, the app falls back to a long link that stores the recap inside the URL.
- 🧪 **Try with sample data:** see a finished carousel before running the prompt.
- 💥 **Comic-book interface:** halftone paper, bold panels and a dark "Doomsday" header with a green-glow step tracker. Mobile-first and keyboard-friendly, with reduced motion when your device asks for it.

---

## 🎭 Theme Gallery

All themes use original styling: no official logos, character art or franchise names.

### Instagram carousels (19)

| Theme | Look | Great for |
|-------|------|-----------|
| **Retro Web-Slinger** 🆕 | 60s comic-book issue: halftone dots, red & blue panels, POW! captions | A year of firsts; juggling life, studies and side projects |
| **Doomsday Protocol** 🆕 | Dark cinematic team-up: steel plating, cosmic green glow, threat readouts | High-stakes missions, teams and big launches |
| **On Repeat** | Music-app year-in-review: dark mode, green accents, playlist vibes | Anyone; the familiar year-in-review look |
| **Arcane Academy** | Magical parchment, spells and old-library academia | Study, research, exams and academic milestones |
| **Level-Up System** | Gamified blue holographic interface | Grinding, ranking up and daily streaks |
| **Hunter System** | Dark, edgy, high-contrast interface | Quests, challenges and hard-won progress |
| **Shinobi Scroll** | Scroll textures, vibrant orange, ninja ranks | Comebacks, rejections and stubborn persistence |
| **Cursed Energy** | Dark, gritty supernatural style | High-pressure years and big breakthroughs |
| **Moonlit Blade** | Traditional Japanese patterns, elemental effects | Routines, practice and steady mastery |
| **Pirate Voyage** | Wanted posters, parchment and adventure | Travel, moves and big journeys |
| **Retro Pixel** | Handheld-console pixel art | Collecting badges, certificates and side quests |
| **Naughty Kid** | Playful, colourful cartoon chaos | Fun, chaotic, light-hearted years |
| **Coffee House Sitcom** | 90s sitcom colours and handwritten fonts | Friends, family and the people who made the year |
| **Legal Eagle** | Sharp, corporate legal drama | Career moves, offers and promotions |
| **Cinema Poster** | Hand-painted vintage Indian film poster | Big emotions, celebrations and family drama |
| **Soft Aesthetic** | Dreamy pastels and elegant type | Self-care, art, writing and gentle growth |
| **Glass OS** | Frosted glass, gradients, floating cards | Designers, product and tech people |
| **Neo-Brutal** | Bold borders and acid colours | Founders, makers and indie hackers |
| **Swiss Grid** | Grid precision, bold type, primary colours | Analytical, data-driven years |

### Single-page layouts (4)

These make one long page (good for LinkedIn or a portfolio) instead of slides: **Modern Minimal**, **Neon Future**, **Paper Scrapbook** and **Executive**.

---

## 🎯 How It Works

1. **Copy the prompt.** Tap *Copy prompt*, then open ChatGPT, Claude or Gemini and paste it. It works best in a chat that remembers you (e.g. ChatGPT with Memory on). If yours doesn't, add a few lines about your year after the prompt.
2. **Paste the reply.** Paste everything the AI answered. The scanner lists what it found, or tells you in plain words what's missing.
3. **Pick a look.** Start with the three themes matched to your year, or browse all 23. Each card previews your own recap.
4. **Download & share.** Choose a size (Post 4:5, Story 9:16 or Original), then share to Instagram or Photos on your phone, or download a PNG zip or a PDF. Upload the slides in order: 01, 02, 03…

The AI reply is a JSON object with: `oneLineSummary`, `yearOverview`, `quote`, `evolution` (from → to), `mindsetEvolution`, `coreThemes`, `biggestWins`, `biggestStruggles`, `skillsGained`, `stats` (6 scores from 0 to 100), `timeline` (4 quarters) and `swot` (strengths & weaknesses). The prompt sets a length limit for each field so the text fits on slides.

---

## 🚀 Run Locally

**Prerequisite:** Node.js 18+. No API key is needed, because the app never calls an AI itself.

```bash
git clone https://github.com/Shashwat-srivastav/RECAP_AI.git
cd RECAP_AI
npm install
npm run dev
```

Open **http://localhost:3000/RECAP_AI/** (the `/RECAP_AI/` path is required).

To test the production build:

```bash
npm run build
npm run preview   # http://localhost:4173/RECAP_AI/
```

> **Testing on a phone:** browsers allow copy and share only on secure (HTTPS) pages or `localhost`. To try *Share to Instagram / Photos* on a real phone, use the deployed site.

---

## 🔗 Link shortener (optional)

Short share links need the small Cloudflare Worker in [`shortener/`](shortener/README.md). It's free, takes about 5 minutes to set up, and stores the links in your own account. After deploying it, add `VITE_SHORTENER_URL=https://recap-links.<you>.workers.dev` to `.env.production` and redeploy the app.

---

## 📦 Deploy (GitHub Pages)

```bash
npm run deploy   # builds and publishes dist/ to the gh-pages branch
```

In the repo's **Settings → Pages**, set the source to **Deploy from a branch → `gh-pages` / (root)**. If it points to `main`, the site shows a blank page, because `main` holds the unbuilt source. Changing the repository's visibility can reset this setting.

The app is a static site, so any static host works (Vercel, Netlify and so on). Build with `npm run build` and serve the `dist/` folder under the `/RECAP_AI/` path, or change `base` in `vite.config.ts`.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 19 + TypeScript** | UI and app logic |
| **Vite** | Dev server and build |
| **Tailwind CSS (CDN)** | Styling, alongside a small comic-book design system in `index.html` |
| **html-to-image** | Renders each slide to a PNG with fonts embedded |
| **jsPDF** / **JSZip** | PDF and ZIP exports |
| **LZ-String** | Compresses the recap into share links |
| **Lucide React** | Icons |

---

## 📂 Project Structure

```
RECAP_AI/
├── App.tsx                    # 4-step flow, progress saving, browser history, header
├── index.html                 # Fonts, Tailwind config, comic (cx-*) and Doomsday (dd-*) design system
├── constants.ts               # The master prompt and the theme list
├── types.ts                   # RecapData and ThemeId types
├── components/
│   ├── PromptStep.tsx         # Step 1: copy prompt, open your AI, sample data
│   ├── InputStep.tsx          # Step 2: paste + live scan
│   ├── ThemeSelector.tsx      # Step 3: recommendations, live previews, browse all
│   ├── RecapView.tsx          # Step 4: carousel preview, sizes, share and export
│   ├── ShareLinkPanel.tsx     # "Get my share link": name it, create, copy, delete
│   ├── InstagramThemes.tsx    # All 19 carousel themes (slides + styles)
│   └── RecapTemplates.tsx     # The 4 single-page layouts
└── utils/
    ├── parser.ts              # parseRecap + analyzeRecap (validation and copy repairs)
    ├── recommend.ts           # Theme metadata and transparent recommendations
    ├── fitSlides.ts           # Shrinks text so every slide fits
    ├── paginate.ts            # Splits long sections into "(cont.)" slides
    ├── exporter.ts            # PNG/ZIP/PDF export, 4:5 & 9:16 framing, native share
    ├── sampleData.ts          # Fictional sample recap for "Try with sample data"
    ├── shortlinks.ts          # Client for the link shortener
    └── urlState.ts            # Long (no-server) share-link encoding
shortener/                     # Cloudflare Worker + KV: RECAP_AI's own link shortener
```

---

## 🤝 Contributing

Contributions are welcome!

1. 🍴 Fork the repository
2. 🌿 Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. 💾 Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. 📤 Push to the branch (`git push origin feature/AmazingFeature`)
5. 🔁 Open a Pull Request

**Adding a theme:**
1. Add its id to `ThemeId` in `types.ts` and an entry in `constants.ts`.
2. Add its CSS (`.theme-<id> .slide`, `.header`, `.item`, …) in `InstagramThemes.tsx`.
3. Add its category, keywords and stats in `utils/recommend.ts`.

The shared fallback layouts, auto-fit and pagination then work automatically. Please keep themes original: no official logos, character art or franchise names.

### Ideas
- 🌐 Internationalisation (i18n)
- ✏️ Editing slide text before export
- 📊 More slide types and data visualisations

---

## 📝 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

## 🌈 Showcase

Made a recap you love? Open an issue titled "Showcase" with your link, or tag **@Shashwat-srivastav** on GitHub.

---

## 📧 Contact

**Shashwat Srivastav**

- GitHub: [@Shashwat-srivastav](https://github.com/Shashwat-srivastav)
- Project: [github.com/Shashwat-srivastav/RECAP_AI](https://github.com/Shashwat-srivastav/RECAP_AI)

---

<div align="center">

Made with ❤️ and ☕ by Shashwat Srivastav

⭐ **Star this repo if you found it helpful!** ⭐

</div>
