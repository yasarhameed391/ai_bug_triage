# YasarTriageAI

AI-powered bug report triage tool.

## Prerequisites

- Node.js 18+
- OpenAI API key

## Setup

1. **Get an OpenAI API key**: https://platform.openai.com/api-keys

2. **Configure the API key**:
   ```bash
   cd server
   # Edit .env and replace with your key
   OPENAI_API_KEY=sk-your-key-here
   ```

## Running

### Development

**Terminal 1 - Backend**:
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend**:
```bash
cd client
npm run dev
```

Access at: http://localhost:3000

**Swagger Documentation**: http://localhost:3002/api-docs

### Production Build

```bash
# Build client
cd client
npm run build

# Serve the dist folder with any static server
npx serve dist
```

## Project Structure

```
TriageAI/
├── client/          # React frontend (Vite)
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.module.css
│   │   └── index.css
│   └── vite.config.js
├── server/          # Express backend
│   ├── index.js
│   └── package.json
├── SPEC.md          # Design specification
└── README.md
```

## API

**POST /api/analyze**

Request:
```json
{ "bugReport": "..." }
```

Response:
```json
{
  "summary": "...",
  "severity": "Critical",
  "priority": "P1",
  "stepsToReproduce": ["Step 1", "Step 2"],
  "rootCause": "..."
}
```