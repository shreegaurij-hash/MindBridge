# MindBridge — Mental Health Awareness & Verified Helpline Directory

MindBridge is an India-focused mental health awareness, self-help, and verified helpline directory web application built with **React + Vite (JavaScript)** and an optional zero-dependency **Node.js** backend.

## Features
- **Multilingual UI & Crisis Templates**: Full support for **English**, **Hindi (हिन्दी)**, and **Kannada (ಕನ್ನಡ)**.
- **MindBridge Pathway**: Four guided, non-diagnostic entry points (*I'm feeling overwhelmed*, *I want to understand my mental health*, *I'm looking for support*, *I'm worried about someone*).
- **Self-Help Studio**: Interactive Guided Breathing timer, 5-4-3-2-1 step-by-step Grounding, Exam & Everyday Stress guide, Sleep Routine guide, and session-only private Reflection Prompts (never stored).
- **Verified Helpline Directory**: Searchable Pan-India, State, and City directory seeded with verified official services (`14416` Tele-MANAS, `112` ERSS, `181` Women Helpline, `1098` Child Helpline, `1800-599-0019` KIRAN, NIMHANS Bengaluru, TISS iCALL, Sneha India) with provider classifications and official source links.
- **Awareness & Myths vs. Facts**: Stigma-free educational articles and 9 myth-vs-fact cards grounded in WHO/MoHFW/NIMHANS sources.
- **Echo & Deterministic Crisis Safety Protocol**: Resource-grounded assistant paired with a deterministic 3-level Crisis Safety Protocol (`112`, `14416`, and consent-gated trusted-person outreach) that operates independently of AI or backend availability.
- **Privacy First**: No user accounts, no tracking, no persistent journal storage, and transparent disclosures.

## Running Locally

### 1. Frontend only (static resource retrieval & deterministic Crisis Safety Protocol)
```bash
npm install
npm run dev
```

### 2. Frontend + Optional Node.js Backend (Echo API proxy)
In terminal 1:
```bash
npm run server
```
In terminal 2:
```bash
npm run dev
```

### 3. Tests, Lint & Production Build
```bash
npm test
npm run lint
npm run build
```

## Optional Credentials (`.env`)
Copy `.env.example` to `.env` if you wish to enable server-side AI synthesis for Echo or optional Firebase Firestore directory syncing. Never place secret API keys in `VITE_*` variables.
- `ECHO_PROVIDER`: `gemini` or `openai`
- `ECHO_API_KEY`: Server-side provider API key
- `ECHO_MODEL`: Optional model name override
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`: Optional Firestore configuration
