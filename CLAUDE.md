# Cat Lab - AI-Powered Cat Gallery

## Project Overview
A Next.js website about cats featuring a history section, image gallery with AI-powered cat naming, and a favourites system.

## Tech Stack
- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **APIs**: The Cat API (free, no auth), Anthropic Claude API (vision)
- **AI Model**: claude-haiku-4-5-20251001 (fast + cheap for vision)

## Features
1. **Cat History** - Timeline of cat domestication with fun facts
2. **Gallery** - Fetches random cat images from The Cat API (12 at a time, load more)
3. **AI Cat Naming** - "Name This Cat" button sends image to Claude vision API, returns creative name + personality
4. **Favourites** - Heart button saves cats to localStorage, viewable in Favourites tab

## API Routes
- `POST /api/name-cat` - Sends image URL to Claude API, returns `{ name, personality }`

## Design Conventions
- Dark theme: background `#0a0c14`, cards `#0f1219`
- Primary blue: `#198FFF`, hover: `#0ea5e9`
- Pink accent for favourites: `#f472b6`
- Rounded corners (2xl), smooth hover transitions
- Responsive grid: 2 cols mobile, 3 tablet, 4 desktop

## Environment Variables
- `ANTHROPIC_API_KEY` - Required for the AI cat naming feature
