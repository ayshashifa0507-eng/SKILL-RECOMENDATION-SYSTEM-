# SkillPath — AI Skill Recommender

A sleek, dark-themed web app that asks users 8 targeted questions and uses Claude AI to recommend personalised skills to learn — with specific reasons tailored to each user's profile.

## ✨ Features

- **8-question assessment** covering role, goals, interests, time availability, tech level, strengths, challenges, and learning style
- **AI-powered recommendations** via Claude claude-sonnet-4-20250514 API
- **4 personalised skill suggestions** with priority levels and tailored reasoning
- **Dark × Neon Orange theme** with ambient grid, glowing accents, and smooth animations
- **Graceful fallback** — works even if the API is unavailable

## 🚀 Getting Started

### Option 1: Open directly
Just open `index.html` in your browser. The app runs without a build step.

> **Note:** The Claude API call requires the Anthropic API key to be injected server-side or via a proxy. If running locally without a key, the app will show fallback recommendations.

### Option 2: Deploy to GitHub Pages
1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, root folder
4. Your app will be live at `https://yourusername.github.io/skill-recommender`

### Option 3: Add your API key (for local development only)
In `app.js`, find the fetch call and add your key to the headers:
```js
headers: {
  "Content-Type": "application/json",
  "x-api-key": "YOUR_API_KEY_HERE",   // add this line
  "anthropic-version": "2023-06-01",  // add this line
},
```
⚠️ **Never commit your API key to a public repo.**

## 📁 File Structure

```
skill-recommender/
├── index.html   — App shell & screen layouts
├── style.css    — Dark × neon orange theme, animations
├── app.js       — Quiz logic + Claude API integration
└── README.md    — This file
```

## 🎨 Design

- **Font:** Syne (headings) + JetBrains Mono (body/labels)
- **Theme:** Near-black (`#0a0a0b`) + neon orange (`#ff6a00`)
- **Effects:** Ambient grid, radial glow, spinning rings, slide-in cards

## 🛠 Tech Stack

- Vanilla HTML / CSS / JavaScript — zero dependencies
- Claude claude-sonnet-4-20250514 via Anthropic Messages API
- Google Fonts (loaded via CDN)

## License

MIT
