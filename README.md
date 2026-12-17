# MelodyAI – AI Songwriting Studio

MelodyAI is an AI-powered songwriting studio that helps users generate song lyrics and structured music prompts based on their creative ideas. It provides a simple workspace with user authentication, a credit-based generation system, and generation history.

Built with Next.js, TypeScript, Supabase, Prisma, and AI models.

## Features

- **AI Lyrics Generation** – Generate original song lyrics using a topic, genre, mood, and language.
- **Music Prompt Generation** – Create structured music prompts based on genre, mood, instruments, vocal style, and tempo/energy.
- **Credit Management** – New users receive 10 credits.
  - Lyrics generation: 5 credits.
  - Music prompt generation: 2 credits.
- **User Authentication** – Sign up and log in using Supabase Auth.
- **Generation History** – Save and view previously generated lyrics and music prompts.
- **Credit Balance** – View the available credit balance.
- **Responsive Interface** – Dark-themed dashboard designed for desktop and mobile screens.
- **AI Provider Configuration** – Uses local Ollama by default, with an optional Gemini integration.

## Technology Stack

| Area               | Technology                       |
| ------------------ | -------------------------------- |
| Frontend           | Next.js 16, React 19, TypeScript |
| Styling            | Tailwind CSS 4                   |
| Authentication     | Supabase Auth                    |
| Database           | Supabase PostgreSQL              |
| ORM                | Prisma 7                         |
| Database Adapter   | Prisma PostgreSQL Adapter        |
| Local AI           | Ollama – Qwen 2.5:3B             |
| Optional Hosted AI | Google Gemini API                |
| Validation         | Zod                              |
| Icons              | Lucide React                     |

## Architecture Overview

```text
Next.js Application
       |
       +-- Frontend
       |     +-- Dashboard
       |     +-- Lyrics Generator
       |     +-- Music Prompt Generator
       |     +-- Generation History
       |
       +-- API Routes
       |     +-- Authentication checks
       |     +-- Input validation
       |     +-- AI generation
       |     +-- Credit management
       |     +-- Generation history
       |
       +-- AI Provider Layer
       |     +-- Ollama
       |     +-- Google Gemini (optional)
       |
       +-- Prisma ORM
       |     +-- PostgreSQL
       |
       +-- Supabase
             +-- Authentication
             +-- PostgreSQL
```

## Credit Management

Each new user receives 10 credits.

| Generation Type | Credit Cost |
| --------------- | ----------: |
| Lyrics          |           5 |
| Music Prompt    |           2 |

Credits are deducted only after successful AI generation.

The application uses an atomic conditional database update inside a Prisma transaction to prevent concurrent requests from spending the same available credits.

The credit deduction and generation history insertion are committed together. If AI generation fails, credits are not deducted.

Each user's credit balance and generation history are associated with their authenticated user ID.

## AI Provider Configuration

MelodyAI uses an AI provider layer to separate the generation functionality from the underlying AI service.

### Option 1: Ollama (Local AI – Tested Configuration)

The default development configuration uses Qwen 2.5:3B through Ollama.

**1. Install Ollama**

Download and install Ollama:

https://ollama.com/

**2. Download the model**

```powershell
ollama pull qwen2.5:3b
```

**3. Verify the installed model**

```powershell
ollama list
```

**4. Configure the environment**

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:3b
```

Ollama runs locally on the development machine. Local inference does not require a paid AI API subscription or API key, but it uses the computer's available CPU/GPU, memory, and storage resources.

The Ollama server must be running when using AI generation features.

### Option 2: Google Gemini (Optional)

The application also includes an optional Google Gemini integration using the `@google/genai` SDK.

If you have valid API access and a supported model configuration, you can configure:

```env
AI_PROVIDER=gemini
GEMINI_MODEL=YOUR_SUPPORTED_GEMINI_MODEL_ID
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Keep API keys on the server side. Never expose private API keys through frontend environment variables or commit them to the repository.

**Note:** The tested assessment configuration is Ollama with Qwen 2.5:3B. Gemini is an optional provider configuration and is not required to run the tested local setup.

## Environment Variables

Create two environment files in the project root: `.env` and `.env.local`.

### 1. `.env` – Database Configuration

Prisma CLI loads environment variables through `dotenv/config` in `prisma7.config.ts`. Therefore, the PostgreSQL connection string must be configured in `.env` when running Prisma CLI commands.

```env
# Supabase PostgreSQL Database
DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"
```

Use the PostgreSQL connection string from your Supabase project.

### 2. `.env.local` – Application and AI Configuration

Configure Supabase authentication and your AI provider in `.env.local`.

```env
# Supabase Authentication
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY

# AI Provider
AI_PROVIDER=ollama

# Ollama Local AI
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:3b

# Optional: Google Gemini Provider
GEMINI_MODEL=YOUR_SUPPORTED_GEMINI_MODEL_ID
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

**Important:**

- Replace all placeholders with your actual configuration values.
- `AI_PROVIDER=ollama` selects the local Ollama provider.
- Ollama must be installed, the `qwen2.5:3b` model must be downloaded, and its local server must be running for AI generation.
- Gemini configuration is optional and only needed when using a compatible Gemini provider configuration.
- Never commit `.env`, `.env.local`, API keys, or database credentials to Git.
- Both environment files should be excluded through `.gitignore`.

## Getting Started

### Prerequisites

- Node.js 24 or a compatible supported version.
- npm.
- A Supabase project with PostgreSQL and Authentication configured.
- Ollama installed locally.
- Qwen 2.5:3B model downloaded.

### Installation

**1. Clone the repository**

```powershell
git clone https://github.com/AdeepaGit/melodyai.git
cd melodyai
```

**2. Install dependencies**

```powershell
npm install
```

**3. Configure environment variables**

Create `.env` and `.env.local` using the examples in the Environment Variables section.

**4. Generate the Prisma Client**

```powershell
npx prisma generate --config prisma7.config.ts
```

**5. Apply database migrations**

```powershell
npx prisma migrate deploy --config prisma7.config.ts
```

Make sure your Supabase PostgreSQL database is accessible and `DATABASE_URL` is configured correctly before running the migration command.

**6. Start the development server**

```powershell
npm run dev
```

Open the application:

http://localhost:3000

Make sure the Ollama server is running before testing AI generation.

## Application Routes

| Route            | Description                  |
| ---------------- | ---------------------------- |
| `/`              | Main dashboard               |
| `/lyrics`        | AI lyrics generator          |
| `/music-prompts` | Music prompt generator       |
| `/history`       | Previously generated content |
| `/login`         | User login                   |
| `/signup`        | User registration            |

## Quality Checks

Run the following commands to validate the application:

**TypeScript validation**

```powershell
npx tsc --noEmit
```

**ESLint**

```powershell
npm run lint
```

**Production build**

```powershell
npm run build
```

The repository also includes a GitHub Actions workflow for automated linting and production build validation.

## Deployment Notes

The default AI configuration uses Ollama running locally on the development machine.

A deployed application cannot directly access an Ollama server running at `127.0.0.1` on a developer's computer. For a publicly accessible deployment, configure a reachable hosted AI inference service and update the AI provider configuration accordingly.

Keep all private credentials and server-side API keys in the deployment platform's environment variable settings.

## Future Improvements

Potential improvements include:

- Credit reservation and refund handling around AI generation.
- Expanded automated tests for authentication, generation, and concurrent credit requests.
- Improved AI generation reliability, request timeouts, and error handling.
- Hosted AI inference for production deployment.
- Monthly subscription plans with recurring credits using Stripe.