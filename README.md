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
- **AI Provider Configuration** – Supports local Ollama and an optional Gemini integration.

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

The application uses an atomic conditional database update inside a Prisma transaction to protect against concurrent requests spending the same credits.

The generation record and credit deduction are committed together. If generation fails, credits are not deducted.

Each user's credit balance and generation history are associated with their authenticated user ID.

## AI Provider Configuration

MelodyAI supports local AI generation through Ollama and an optional hosted Gemini integration.

### Option 1: Ollama (Local AI)

The default development configuration uses Qwen 2.5:3B through Ollama.

Install Ollama from:

https://ollama.com/

Download the model:

```powershell
ollama pull qwen2.5:3b
```

Start Ollama and verify that the model is available:

```powershell
ollama list
```

Configure the environment:

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:3b
```

Ollama runs locally on the development machine.

### Option 2: Google Gemini (Optional)

The application also includes an optional Google Gemini integration through the `@google/genai` SDK.

Configure the following environment variables if you have valid API access:

```env
AI_PROVIDER=gemini
GEMINI_MODEL=YOUR_SUPPORTED_GEMINI_MODEL_ID
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Keep API keys on the server side. Never expose them through frontend environment variables or commit them to the repository.

The assessment's local Ollama configuration does not require a paid AI API.

## Environment Variables

Create a `.env.local` file in the project root.

Example:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY

# Database
DATABASE_URL=YOUR_POSTGRESQL_CONNECTION_STRING

# AI Provider
AI_PROVIDER=ollama

# Ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:3b

# Optional Gemini
GEMINI_MODEL=YOUR_SUPPORTED_GEMINI_MODEL_ID
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Use the actual values from your Supabase project. Do not commit `.env.local` or other files containing secrets.

## Getting Started

### Prerequisites

- Node.js 24 or a compatible supported version.
- npm.
- Supabase project with PostgreSQL and Authentication configured.
- Ollama installed locally.
- Qwen 2.5:3B model downloaded.

### Installation

Clone the repository:

```powershell
git clone https://github.com/AdeepaGit