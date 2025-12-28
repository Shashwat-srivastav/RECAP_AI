<div align="center">
<!-- <img width="1200" height="475" alt="RECAP_AI Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" /> -->

# 📅 RECAP_AI

**Transform Your Year Into a Visual Story**

[![React](https://img.shields.io/badge/React-19.2.3-61DAFB?logo=react&logoColor=white)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.2.0-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CDN-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[Live Demo]( https://shashwat-srivastav.github.io/RECAP_AI/) • [Report Bug](https://github.com/Shashwat-srivastav/RECAP_AI/issues) • [Request Feature](https://github.com/Shashwat-srivastav/RECAP_AI/issues)

</div>

---

## 🌟 Overview

**RECAP_AI** is an AI-powered web application that transforms your annual reflections into stunning, shareable visual recaps. Powered by Google's Gemini AI, it analyzes your thoughts, achievements, and growth to create beautifully designed year-in-review stories.

Whether you're tracking personal growth, professional milestones, or life transitions—RECAP_AI turns raw text into aesthetic, Instagram-ready visuals with **20+ unique themes** inspired by popular culture, design trends, and timeless aesthetics.

### ✨ Key Features

- 🤖 **AI-Powered Analysis** - Gemini AI extracts insights, themes, wins, struggles & growth
- 🎨 **20+ Stunning Themes** - From Cyberpunk to Anime, Corporate to Glassmorphism
- 📊 **Rich Data Visualization** - Timeline, stats, SWOT analysis, evolution tracking
- 🔗 **Shareable Links** - Generate compressed URLs to share your recap instantly
- 📱 **Fully Responsive** - Perfect display on mobile, tablet, and desktop
- ❄️ **Festive UI** - Seasonal snowfall effect & smooth animations
- 🖨️ **Print-Friendly** - Export as PDF or high-quality prints
- 🎯 **Zero Backend** - Pure frontend, deployed anywhere

---

## 🎭 Theme Gallery

| Theme | Style | Best For |
|-------|-------|----------|
| **Minimal** | Clean, Swiss design | Professional portfolios |
| **Wizarding World** | Magical parchment & spells | Harry Potter fans |
| **Cyberpunk** | Neon, futuristic glitch | Tech enthusiasts |
| **Journal** | Handwritten, vintage paper | Personal reflections |
| **Executive** | Dark, corporate elegance | Business professionals |
| **Legal Eagle** | Sophisticated legal drama | Suits fans |
| **Central Perk** | 90s sitcom coffee shop | Friends fans |
| **Spotify Wrapped** | Dark mode & playlists | Music lovers |
| **System Leveling** | Gamified blue interface | Solo Leveling fans |
| **Hunter System** | Dark, edgy high-contrast | Hunter x Hunter fans |
| **Pocket Monster** | Retro pixel art gameboy | Pokemon trainers |
| **Naughty Kid** | Playful, colorful chaos | Shinchan fans |
| **Aesthetic** | Soft pastels, dreamy vibes | Instagram creators |
| **Glassmorphism** | Translucent, modern blur | UI/UX designers |
| **Neobrutalism** | Bold, raw typography | Designers & artists |
| **Swiss** | Grid-based precision | Minimalists |
| **Ninja Scroll** | Anime-inspired orange/black | Naruto fans |
| **Slayer Corps** | Japanese patterns | Demon Slayer fans |
| **Cursed Energy** | Dark sorcery theme | JJK fans |
| **Grand Line** | Wanted posters & parchment | One Piece fans |
| **Cinema Poster** | Cinematic gold | Bollywood buffs |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18+ recommended)
- **Google Gemini API Key** ([Get one free](https://ai.google.dev/))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Shashwat-srivastav/RECAP_AI.git
   cd RECAP_AI
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API Key**
   
   Create a `.env.local` file in the root directory:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   
   Navigate to `http://localhost:3000`

---

## 📦 Build & Deploy

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

### Deployment Options

#### Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

#### Netlify
```bash
npm i -g netlify-cli
npm run build
netlify deploy --prod
```

#### GitHub Pages
```bash
npm install -D gh-pages
```
Add to `package.json`:
```json
"scripts": {
  "deploy": "vite build && gh-pages -d dist"
}
```
Deploy:
```bash
npm run deploy
```

> **Note:** Set `GEMINI_API_KEY` as an environment variable in your deployment platform.

---

## 🎯 How It Works

### 1️⃣ **Prompt Generation**
Choose between:
- 📝 **Custom Prompt** - Write your own reflection
- ⚡ **Quick Start** - AI generates contextual questions

### 2️⃣ **Context Input**
- Paste your year's achievements, struggles, learnings
- Or upload journal entries, notes, documents

### 3️⃣ **AI Processing**
Gemini AI analyzes and extracts:
- ✅ Year overview & one-line summary
- 🎯 Core themes (3-5 main topics)
- 🏆 Biggest wins & struggles
- 🧠 Skills gained & mindset shifts
- 📈 Timeline (monthly breakdown)
- 📊 Stats visualization (0-100 scale)
- 💡 SWOT analysis
- 🎭 Evolution journey (from → to)

### 4️⃣ **Theme Selection**
- Preview 13 unique design themes
- Real-time rendering with your data

### 5️⃣ **Share & Export**
- Generate shareable links
- Print as PDF
- Screenshot for social media

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **React 19** | UI framework with hooks |
| **TypeScript** | Type-safe development |
| **Vite** | Lightning-fast build tool |
| **Tailwind CSS** | Utility-first styling |
| **Lucide React** | Beautiful icon library |
| **Gemini AI** | Natural language processing |
| **LZ-String** | URL compression for sharing |

---

## 📂 Project Structure

```
RECAP_AI/
├── components/
│   ├── InputStep.tsx          # Text input & parsing
│   ├── PromptStep.tsx         # Initial prompt selection
│   ├── ThemeSelector.tsx      # Theme preview grid
│   ├── RecapView.tsx          # Final render view
│   ├── RecapTemplates.tsx     # 4 custom themes
│   ├── InstagramThemes.tsx    # 9 Instagram-style themes
│   └── Snowfall.tsx           # Festive animation
├── themes/                     # HTML template files
├── utils/
│   ├── parser.ts              # AI response parsing
│   └── urlState.ts            # URL compression logic
├── types.ts                    # TypeScript interfaces
├── constants.ts                # Theme configurations
├── App.tsx                     # Main app logic
└── index.html                  # Entry point
```

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. 🍴 Fork the repository
2. 🌿 Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. 💾 Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. 📤 Push to the branch (`git push origin feature/AmazingFeature`)
5. 🔁 Open a Pull Request

### Ideas for Contributions
- 🎨 New theme designs
- 🌐 Internationalization (i18n)
- 📊 Enhanced data visualizations
- 🔌 Integration with other AI models
- 📱 Native mobile app version

---

## 📝 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Tailwind CSS](https://tailwindcss.com/) - Beautiful styling made easy
- [Lucide](https://lucide.dev/) - Icon system
- [Vite](https://vitejs.dev/) - Next-gen build tool
- Design inspiration from Spotify Wrapped, Instagram Stories, and modern UI trends

---

## 🌈 Showcase

Created an amazing recap? Share it with the community!

Tag **@Shashwat-srivastav** on GitHub or open an issue titled "Showcase" with your link.

---

## 📧 Contact

**Shashwat Srivastav**

- GitHub: [@Shashwat-srivastav](https://github.com/Shashwat-srivastav)
- Project Link: [https://github.com/Shashwat-srivastav/RECAP_AI](https://github.com/Shashwat-srivastav/RECAP_AI)

---

<div align="center">

Made with ❤️ and ☕ by Shashwat Srivastav

⭐ **Star this repo if you found it helpful!** ⭐

</div>
