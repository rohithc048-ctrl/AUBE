# AUBE — AI Enquiry-Tracking System

**AUBE** (*pronounced “Obb”*, French for *dawn / first light*) is an AI enquiry-tracking system for coaching centres and schools first, and later clinics, salons, and showrooms.

> **No enquiry is forgotten.**

## Pages
- **`index.html`** — Landing page with pure-white left-to-right opening animation, Telugu-English-Hindi cycling greeting pill, interactive scenario builder, sample call preview, features, industry tabs, pilot pricing, FAQ, and validated demo booking form.
- **`login.html`** — Owner login page with presentation demo credentials (`owner@aubeai.in` / `aube-demo-2026`, editable in `config.js`). Structured for future Firebase Authentication.
- **`dashboard.html`** — Owner SaaS dashboard with 6 KPI cards, enquiry pipeline table, search, status filters, detail slide-over drawer, callback priority queues, visits/joined views, call recording player (`/sample-call-audio.mp3` fallback + transcript preview), sample monthly reports, CSV export, and settings.

## Run Locally
```bash
node server.js
```
Open:
- Landing Page: `http://localhost:4173/index.html`
- Owner Login: `http://localhost:4173/login.html`
- Owner Dashboard: `http://localhost:4173/dashboard.html`

## Configuration
All editable brand tokens, demo credentials, pricing, sample enquiries, call transcript, and future Google Sheets / n8n webhook URLs live in **`config.js`**.
