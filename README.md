# StarLoop AI

An AI-assisted crochet workbench built with **Next.js (App Router), TypeScript, and Tailwind CSS** and deployed on **Vercel**, designed to decode crochet patterns from text, YouTube videos, external pattern links, and chart screenshots—while supporting tapestry pixel-grid workflows and amigurumi presets.

## Overview

StarLoop AI brings pattern ingestion, stitch normalization, and visual inspection into one workspace so makers do not have to manually transcribe video timestamps or translate unfamiliar chart notation row by row.

### Key Capabilities

* **Multi-Source Pattern Decoding:** Accepts raw text, YouTube links, external blog/pattern URLs, and chart screenshots.
* **US Stitch Normalization:** Translates chart and international notations into standard US crochet shorthand (`sc`, `inc`, `dc`, `dec`).
* **Focused Scope:** Replaces a standalone palette-generator module with YouTube and external pattern-link decoding to prioritize end-to-end pattern ingestion.
* **Starter Presets & Grids:** Includes a **flower** preset (replacing a sphere-equivalent mini octopus preset for distinct geometry) alongside browser-based K-Means color quantization for tapestry pixel grids where enabled.

## Architecture & Tech Stack

| Layer | Technology | Role |
| --- | --- | --- |
| **Framework** | Next.js (App Router) | Routing, server/client boundaries, and App Router layouts |
| **Language** | TypeScript | Typed schemas for decoded patterns, stitch steps, and presets |
| **Styling** | Tailwind CSS | Responsive, dark-friendly workbench UI |
| **Deployment** | Vercel | Preview and production hosting from GitHub |
| **Client Grid Tooling** | Browser K-Means (optional/enabled) | Client-side color quantization for tapestry pixel grids |

## Getting Started

1. **Clone the repository**
```bash
git clone <https://github.com/sohamirr/Starloop.git>
cd starloop-ai

```


2. **Install dependencies**
```bash
npm install

```


3. **Configure environment variables**
Add any required LLM, transcription, or vision API keys to `.env.local` according to your configured provider.
4. **Run locally**
```bash
npm run dev

```


Open `http://localhost:3000` in your browser.

## Usage Workflow

1. **Select an input source:** Paste pattern text, enter a YouTube or external pattern URL, or upload a chart screenshot.
2. **Decode and normalize:** Extract rounds or rows and normalize stitch terminology into US terms (`sc`, `inc`, `dc`, `dec`).
3. **Inspect and track:** Load a starter shape (such as the **flower** preset) or review a tapestry grid, then follow the decoded steps as you work.

## Limitations & Roadmap

* **Source accuracy:** Auto-captions, paywalled blogs, and low-resolution chart screenshots can produce ambiguous counts that should be manually verified before starting.
* **Validation & presets:** Add per-round stitch-count checks and expand the amigurumi and wearable preset library.
* **Exports:** Add one-click Markdown/PDF checklists and shareable project snapshots.

## Deployment

Deploy by connecting the repository to **Vercel** and configuring the required `.env.local` variables in the Vercel project settings.
