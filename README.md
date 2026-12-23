<div align="center">

# SafeIN

**Free, privacy-first scam checker for India — scan links, SMS, WhatsApp messages, UPI IDs, phone numbers, and QR screenshots locally.**

![SafeIN Demo](./safein-demo.gif)

[![Live Repo](https://img.shields.io/badge/GitHub-thefallenmaster%2Fsafein-1D4ED8?style=flat-square&logo=github)](https://github.com/thefallenmaster/safein)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=000)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?style=flat-square&logo=typescript&logoColor=fff)](https://www.typescriptlang.org/)
[![Privacy](https://img.shields.io/badge/Privacy-100%25%20Local%20Scan-16A34A?style=flat-square)](#privacy-first-by-design)

</div>

---

## Why SafeIN?

Online fraud in India—fake KYC alerts, UPI QR traps, phishing links, and digital arrest threats—often succeeds because users have no fast, private way to check a suspicious message before clicking or paying.

**SafeIN** runs right in your browser, explains every red flag in plain language, and points you directly to official Indian government portals when you need to verify or report fraud.

## Features

- **Website & Phishing Link Checker** — Flags suspicious domains, lookalike URLs, risky TLDs, and shortened links.
- **SMS & WhatsApp Scam Detector** — Spots KYC threats, urgency tactics, fake courier/utility notices, and investment/digital arrest patterns.
- **UPI ID & QR Code Scanner** — Decodes UPI QR screenshots locally with `jsQR` before you pay.
- **Screenshot OCR Reader** — Extracts text from images right inside your browser using `Tesseract.js`.
- **Optional Live DNS & Domain-Age Check** — Only runs network verification when you explicitly click **Verify Domain**.
- **Official Indian Govt Portal Directory** — Quick links to:
  - **National Cyber Crime Helpline (`1930`)** & **NCRP Suspect DB** (`cybercrime.gov.in`)
  - **Sanchar Saathi Chakshu** (`sancharsaathi.gov.in`) — report fraud calls, SMS & WhatsApp
  - **RBI Sachet** (`sachet.rbi.org.in`) — check registered deposit entities
  - **SEBI Intermediaries** (`sebi.gov.in`) — verify stock brokers & advisers
  - **Parivahan e-Challan** — verify traffic challan notices
- **Accuracy Audit & Benchmark Suite** — Includes a built-in Express API and benchmark dashboard covering 1,200+ test records, confusion matrix, and failure-mode analysis.

## How It Works

1. **Paste or Upload** — Paste a link, SMS, WhatsApp forward, UPI ID, or phone number — or drop a screenshot / QR code image.
2. **Local Analysis** — SafeIN runs heuristic rules, OCR (`Tesseract.js`), and QR decoding (`jsQR`) directly on your device.
3. **Verdict & Action** — Get a **0–100 risk score** (`safe`, `suspicious`, or `high_risk`), clear red flags, and recommended next steps with official reporting links.

## Privacy First by Design

- Text scans, QR code decoding, and screenshot OCR run **locally in your browser**.
- Your private messages and images are **not uploaded** to any server for standard checks.
- Live DNS/domain-age checks run **only on demand** when you click **Verify Domain**.

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/thefallenmaster/safein.git
cd safein

# 2. Install dependencies
npm install

# 3. Run the development server (starts on http://localhost:3000)
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Express + Vite development server |
| `npm run build` | Build the production frontend bundle |
| `npm run start` | Run the server in production/start mode |
| `npm run lint` | Type-check the codebase with `tsc --noEmit` |
| `npm run clean` | Remove build outputs (`dist`, `server.js`) |

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check and dataset size |
| `POST` | `/api/analyse` | Analyse a single string (`{ input, liveDns? }`) |
| `POST` | `/api/verify` | Verify entities for a single input |
| `POST` | `/api/analyse/batch` | Batch analyse up to 2,000 inputs |
| `GET` | `/api/benchmark` | Run benchmark suite (`?suite=independent\|builtin\|combined`) |

## Tech Stack

- **Frontend:** React 19, Vite 8, Tailwind CSS 4, Lucide Icons
- **Local Scanning:** `tesseract.js` (OCR), `jsqr` (QR decoding)
- **Backend / API:** Node.js, Express, TypeScript (`tsx`)

## Emergency Help (India)

If you have already sent money or shared sensitive details:
- Call **`1930`** (National Cyber Crime Helpline) immediately.
- Report on **[cybercrime.gov.in](https://cybercrime.gov.in)** with your transaction UTR and screenshots.
- Block your card or UPI inside your official bank app right away.

---

<div align="center">
Made for safer digital payments & browsing in India.
</div>
