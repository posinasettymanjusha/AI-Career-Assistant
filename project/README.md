# CareerPilot AI — Your AI-Powered Career Assistant

CareerPilot AI is a production-grade, AI-powered career assistant that helps job seekers optimize their resumes, analyze job descriptions, generate ATS-friendly cover letters, track applications, and plan their path toward their dream company.

Built with React, TypeScript, Vite, Tailwind CSS, and Supabase.

---

## Features

- **Resume Upload & Parsing** — Upload your resume and let AI extract skills, experience, projects, and education.
- **Job Description Analyzer** — Paste any job description and get a structured breakdown of required skills, responsibilities, qualifications, and difficulty level.
- **ATS Score & Resume Match** — Compare your resume against a job description with a weighted ATS scoring algorithm. Get strengths, weaknesses, missing keywords, hiring probability, section-wise suggestions, and AI-powered section rewrites.
- **AI Cover Letter Generator** — Generate personalized, ATS-friendly cover letters with real-time quality checks (Professional Score, ATS Compatibility, Grammar, Personalization, Keyword Match, Tone, and Length analysis). Export as PDF, DOCX, TXT, Copy to Clipboard, or Print.
- **Resume Optimizer** — Get actionable recommendations to improve your resume for a specific role.
- **Dream Company Analysis** — Identify skill gaps and get a career roadmap to land your dream job at your target company.
- **Career Dashboard** — Visualize career health, skill radar, ATS trends, missing skills, learning recommendations, recent reports, and quick actions.
- **Application Tracker** — Track your job applications and their status.
- **Dark Mode** — Full dark mode support across the app.
- **Responsive Design** — Optimized for mobile, tablet, and desktop.

---

## Tech Stack

| Category | Technology |
|----------|-----------|
| Frontend | React 18, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Animations | Framer Motion |
| Notifications | React Hot Toast |
| Charts | Recharts |
| Backend / Database | Supabase (PostgreSQL + Auth + RLS) |
| Routing | React Router v6 |

---

## Folder Structure

```
CareerPilot-AI/
├── public/                  # Static assets
├── src/
│   ├── components/
│   │   ├── auth/            # Auth-related components (ProtectedRoute)
│   │   ├── common/          # Reusable UI components (Card, Badge, Spinner, etc.)
│   │   └── layout/          # Layout components (TopNav)
│   ├── context/             # React contexts (AuthContext, ThemeContext)
│   ├── hooks/               # Custom hooks (useProfile)
│   ├── layouts/             # Page layouts (MainLayout)
│   ├── pages/               # Page components
│   │   ├── AtsScore.tsx
│   │   ├── AuthPage.tsx
│   │   ├── CareerDashboard.tsx
│   │   ├── CoverLetter.tsx
│   │   ├── Dashboard.tsx
│   │   ├── DreamCompany.tsx
│   │   ├── JobAnalyzer.tsx
│   │   ├── MasterProfile.tsx
│   │   ├── ResumeOptimizer.tsx
│   │   └── ResumeUpload.tsx
│   ├── services/            # Business logic services
│   │   ├── aiService.ts     # AI analysis functions
│   │   ├── dataService.ts   # Supabase CRUD operations
│   │   ├── jobTemplates.ts  # Pre-built job templates
│   │   ├── supabaseClient.ts
│   │   └── validation.ts    # Input validation utilities
│   ├── types/               # TypeScript type definitions
│   ├── App.tsx              # Main app component with routing
│   ├── main.tsx             # App entry point
│   └── index.css           # Global styles
├── supabase/
│   └── migrations/          # Database migrations
├── .gitignore
├── LICENSE
├── README.md
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Installation Guide

### Prerequisites

- Node.js 18+ and npm
- A Supabase project (free tier works)

### Steps

1. **Clone the repository**

```bash
git clone https://github.com/<your-username>/CareerPilot-AI.git
cd CareerPilot-AI
```

2. **Install dependencies**

```bash
npm install
```

3. **Set up environment variables**

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Run database migrations**

Apply the migrations in `supabase/migrations/` to your Supabase project using the Supabase MCP tools or dashboard.

5. **Start the development server**

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Usage Guide

1. **Sign up / Sign in** — Create an account or sign in with email and password.
2. **Upload your resume** — Go to Resume Upload and upload a PDF/DOCX/TXT resume.
3. **Analyze a job description** — Paste a job description in the Job Analyzer to get a structured breakdown.
4. **Calculate ATS Score** — Select a resume and job, then run the ATS analysis to see your match score, strengths, weaknesses, and suggestions.
5. **Generate a cover letter** — Enter your name, company, job title, and job description to generate a personalized cover letter with quality checks.
6. **Optimize your resume** — Get AI-powered recommendations to improve your resume for a specific role.
7. **Analyze your dream company** — Identify skill gaps and get a career roadmap.
8. **Track applications** — Keep track of your job applications and their status.

---

## Deployment Instructions

### Deploy to Bolt (recommended)

1. Push your code to GitHub.
2. Connect your GitHub repository to Bolt.
3. Bolt automatically builds and deploys your app.

### Deploy to Vercel / Netlify

1. Push your code to GitHub.
2. Import the repository into Vercel or Netlify.
3. Set the build command to `npm run build` and the output directory to `dist`.
4. Add your environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
5. Deploy.

### Deploy to Supabase

The Supabase backend is already provisioned. Ensure your migrations are applied and RLS policies are enabled.

---

## Screenshots

> Add screenshots of the following views after running the app:
>
> - Dashboard
> - ATS Score Report
> - Cover Letter Generator
> - Job Analyzer
> - Dream Company Analysis
> - Resume Optimizer

---

## Future Enhancements

- **Real AI integration** — Connect to OpenAI / Anthropic APIs for real resume parsing and cover letter generation.
- **Resume builder** — Drag-and-drop resume builder with live preview.
- **Interview prep** — AI-generated interview questions based on the job description.
- **Salary insights** — Market salary data based on role and location.
- **Chrome extension** — One-click job description extraction from LinkedIn / Indeed.
- **Multi-language support** — Generate cover letters in multiple languages.
- **Email integration** — Send cover letters directly to recruiters.
- **Application auto-fill** — Auto-fill job applications using profile data.

---

## Input Validation

All inputs are validated before processing:

- **Job Description** — Must contain real job content (skills, responsibilities, qualifications). Gibberish and random text are rejected.
- **Resume** — Must contain recognizable resume sections (education, experience, projects, or skills).
- **Company Name** — Must be a valid name (not numbers, symbols, or gibberish).
- **Job Title** — Must be a recognized professional title.
- **Applicant Name** — Must be a valid name.

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## Author

Built with care by the CareerPilot AI team.

> Note: This project uses Supabase for backend services. Ensure your `.env` file is properly configured and never committed to version control.
