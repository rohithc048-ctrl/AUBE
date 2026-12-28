# AUBE — AI Enquiry-Tracking System

**AUBE** (*pronounced “Obb”*, French for *dawn / first light*) is an AI enquiry-tracking system for coaching centres and schools first, and later clinics, salons, and showrooms.

> **No enquiry is forgotten.**

## Overview
- **`index.html`** — Public AUBE website featuring a pure-white left-to-right opening animation, Telugu-English-Hindi cycling greeting pill, interactive scenario builder, sample call & transcript preview, capabilities, industry tabs, pilot pricing (`₹2,999` setup · `₹1,999/month`, `100 minutes included`), FAQ, and validated demo booking form.
- **`config.js`** — Editable configuration for branding, theme colours, pricing, sample call transcript, and future Google Sheets / n8n webhook URLs.
- **`data-service.js`** — Demo booking submission helper (`submitDemoBooking()`), ready to connect to your live n8n webhook.
- **`motion.js`** — Pure-white single-element `playAubeIntro()` opening, left-to-right heading typing, cursor/touch letter wave, spider-web parallax, magnetic buttons, and scroll progress bar.

## Run Locally
```bash
node server.js
```
Open: `http://localhost:4173/index.html`

## Contact
Instagram: **@aubeai**
