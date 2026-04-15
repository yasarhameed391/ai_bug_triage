# YasarTriageAI - Bug Report Analysis Tool

## Project Overview
- **Project Name**: TriageAI
- **Type**: Full-stack web application
- **Core Functionality**: AI-powered bug report analysis that extracts cleaned summary, severity, priority, steps to reproduce, and possible root cause from raw bug reports
- **Target Users**: QA engineers, developers, product managers

---

## Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **Styling**: CSS Modules with custom properties
- **HTTP Client**: Fetch API
- **Animations**: CSS keyframes + custom spinner

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **AI**: OpenAI API (GPT-4)
- **Port**: 3001

---

## UI/UX Specification

### Color Palette (Dark Theme)
- **Background Primary**: #0a0a0f (deep black)
- **Background Secondary**: #12121a (card background)
- **Background Tertiary**: #1a1a24 (input background)
- **Accent Primary**: #6366f1 (indigo-500)
- **Accent Secondary**: #818cf8 (indigo-400)
- **Accent Glow**: rgba(99, 102, 241, 0.3)
- **Text Primary**: #f1f5f9 (slate-100)
- **Text Secondary**: #94a3b8 (slate-400)
- **Text Muted**: #64748b (slate-500)
- **Border**: #2a2a3a
- **Success**: #10b981 (emerald-500)
- **Warning**: #f59e0b (amber-500)
- **Error**: #ef4444 (red-500)

### Severity Colors
- **Critical**: #dc2626 (red-600)
- **High**: #f97316 (orange-500)
- **Medium**: #eab308 (yellow-500)
- **Low**: #22c55e (green-500)

### Typography
- **Font Family**: "JetBrains Mono" for code, "Outfit" for UI text
- **Heading (H1)**: 2.5rem, weight 700
- **Heading (H2)**: 1.5rem, weight 600
- **Body**: 1rem, weight 400
- **Small**: 0.875rem, weight 400

### Layout Structure
- **Max Width**: 1200px centered
- **Padding**: 2rem
- **Gap**: 1.5rem

### Components

#### 1. Header
- Logo: "TriageAI" with circuit icon
- Tagline: "AI-Powered Bug Triage"

#### 2. Input Section
- Large textarea (min-height: 200px)
- Placeholder: "Paste your bug report here..."
- Character count display

#### 3. Analyze Button
- Full width on mobile, auto on desktop
- Gradient background (indigo to purple)
- Hover: subtle lift + glow
- Loading state: spinner + "Analyzing..."

#### 4. Results Section (Card-based grid)

**Card 1: Summary**
- Icon: document text
- Cleaned summary (2-3 sentences)

**Card 2: Severity**
- Badge with color coding
- Large text display

**Card 3: Priority**
- Badge with priority number (P1-P4)
- Color coded

**Card 4: Steps to Reproduce**
- Numbered list
- Icon: list ordered

**Card 5: Root Cause**
- Icon: search
- Possible causes list

### Animations
- **Loading Spinner**: Rotating gradient ring
- **Card Entrance**: Staggered fade-in + slide-up (200ms delay each)
- **Button Hover**: translateY(-2px) + box-shadow
- **Input Focus**: Border glow animation

### Responsive Breakpoints
- **Mobile**: < 640px (single column)
- **Tablet**: 640px - 1024px (2 columns)
- **Desktop**: > 1024px (3 columns for results)

---

## Functionality Specification

### API Endpoints

#### POST /api/analyze
**Request**:
```json
{
  "bugReport": "string"
}
```

**Response**:
```json
{
  "summary": "string",
  "severity": "Low" | "Medium" | "High" | "Critical",
  "priority": "P1" | "P2" | "P3" | "P4",
  "stepsToReproduce": ["string"],
  "rootCause": "string"
}
```

### Prompt Engineering
System prompt instructs the AI to:
1. Extract a clear, concise summary
2. Assess severity based on business impact
3. Assign priority (P1=critical, P4=low)
4. List clear steps to reproduce
5. Suggest possible root causes

### Error Handling
- Empty input: Show validation message
- API error: Display friendly error with retry option
- Rate limit: Show appropriate message

---

## Project Structure

```
TriageAI/
├── SPEC.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── App.module.css
│       └── index.css
└── server/
    ├── package.json
    └── index.js
```

---

## Acceptance Criteria

1. ✅ Input textarea accepts bug report text
2. ✅ "Analyze Bug" button triggers API call
3. ✅ Loading animation displays during processing
4. ✅ Results display in 5 separate cards
5. ✅ Severity shows appropriate color
6. ✅ Dark theme applied throughout
7. ✅ Responsive layout works on all screen sizes
8. ✅ Error states handled gracefully
9. ✅ Production-ready folder structure