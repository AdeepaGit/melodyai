# MelodyAI â€“ Developer Assessment

## Part 2:1 Answers to the Five Technical Questions

1. How did you find and select your free AI model/API? What are its limitations, and how would you replace it with another provider later?

I explored locally runnable AI models and selected Qwen 2.5:3B through Ollama because the assessment permits local models and I wanted to avoid paid API usage. Ollama provides a local HTTP API, allowing my Next.js backend to generate both lyrics and structured music prompts without requiring an external AI service. Its limitations include generation quality, inference speed, and dependence on the development machine's available resources. For future flexibility, I implemented a separate AI provider layer that allows me to switch providers through environment variables without changing the generation API routes. A hosted provider could be integrated later, provided its usage terms and costs meet the project's requirements.

2. Two generation requests arrive simultaneously when a user has only enough credits for one. How would you prevent both requests from using those credits?

I implemented an atomic conditional database update using Prisma, checking whether the user's balance is sufficient before deducting credits. If two requests arrive simultaneously, only one can successfully update the balance because the database performs the conditional update atomically. The other request receives an insufficient-credits response instead of deducting credits. I also perform the credit deduction and generation history insertion within the same database transaction, ensuring they succeed or fail together. AI generation happens before this transaction, so both requests might use inference resources, but only one can consume the credits.

3. Which AI coding tools did you use? Give one example where an AI tool helped and one example where its output was incorrect or needed fixing.

I used ChatGPT, Claude Code, Google Stitch, and Lovable during development. These tools helped me plan the application structure, generate UI components, implement API functionality, and investigate errors. For example, AI assistance helped me develop the credit management implementation using atomic database updates and Prisma transactions. However, some generated code needed correction: a Next.js route configuration using a runtime setting was incompatible with the project's Cache Components configuration. I removed the incompatible setting, tested the application again, and verified the production build.

4. How would you introduce a monthly subscription with recurring credits using Stripe? What would the main implementation steps be?
I would integrate Stripe Checkout and create monthly subscription products with corresponding prices. Each subscription would be associated with the authenticated user's account in the database. I would implement secure Stripe webhooks to verify subscription payment events and grant the appropriate monthly credits after successful payments. I would also use webhook event IDs to prevent duplicate credit grants and handle renewals, failed payments, cancellations, and subscription status changes. Database transactions would ensure that subscription-related credit updates are applied consistently.

5. Your application is live but suddenly becomes slow. What would you investigate first?

I would first check application logs, API response times, and server resource usage to identify where the slowdown occurs. Since AI generation is a major feature of MelodyAI, I would investigate model inference time, CPU and memory usage, and AI provider response times. I would also examine PostgreSQL query performance, database connections, and concurrent requests. Additionally, I would check network latency, external service availability, and any rate limits. Based on the findings, I would optimize the affected components and consider a more scalable AI hosting solution if inference is the bottleneck.

### 2. AI Model/API Selection and Setup

**Selected model:** Qwen 2.5:3B
**Runtime/API:** Ollama Local API
**Provider type:** Locally hosted open model

I selected Qwen 2.5:3B and ran it locally using Ollama. I chose this setup because it allows the application to generate lyrics and music prompts without depending on a paid, third-party AI API or requiring a paid API key.

## Local Setup

1. Installed Ollama on my Windows development machine.
2. Downloaded the Qwen 2.5:3B model.
3. Started the Ollama local server.
4. Connected the Next.js backend to Ollama through its local API.
5. Configured the application using environment variables:

```env
AI_PROVIDER=ollama
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen2.5:3b
```

## Cost and Limitations

- No paid AI API subscription or API key is required for local inference.
- Model execution uses the computer's own CPU/GPU and memory resources.
- Response speed and quality depend on the available hardware and model size.
- The local Ollama server must be running for AI generation to work.
- A deployed application cannot directly access the Ollama server running on my personal computer; a separate hosted inference setup would be needed for public deployment.

## Provider Flexibility

I separated AI provider integration from the generation features so that another compatible provider can be introduced later without redesigning the entire application.

### 3. AI Usage Note

I used AI-assisted development tools during the planning, implementation, debugging, and documentation of MelodyAI.

**Tools used:**
- **ChatGPT:** Requirements analysis, technical guidance, implementation planning, debugging explanations, and reviewing architectural decisions.
- **Claude Code** Assistance with code implementation, refactoring, debugging, and understanding project structure.
- **Google Stitch and Lovable:** UI design exploration and interface ideas.

AI-generated suggestions were treated as recommendations rather than automatically accepted solutions. I reviewed the generated code, adapted it to the existing project architecture, and ran TypeScript checks, ESLint, production builds, and manual application tests.

### Example Prompts

**1. Requirements and architecture**

"Review these application requirements and propose a suitable Next.js architecture using TypeScript, Supabase authentication, PostgreSQL, and Prisma. Include the main routes, API endpoints, database models, and project structure."

**2. UI development**

"Design a modern, responsive AI songwriting dashboard with a premium dark theme. Include navigation, a visible credit balance, lyrics generation, music prompt generation, and generation history."

**3. Credit management**

"Implement a secure database-backed credit system. New users should receive 10 credits, lyrics generation should cost 5 credits, and music prompt generation should cost 2 credits. Deduct credits only after successful generation and prevent concurrent requests from spending the same balance."

**4. Debugging**

"Investigate this Next.js production build error. Explain the root cause and suggest a fix that is compatible with the current Next.js configuration. Avoid introducing unnecessary configuration changes."

**5. Code review and validation**

"Review these API routes for authentication, input validation, error handling, database transaction safety, and credit deduction consistency. Identify potential issues and recommend improvements."

## My Contribution

I made the implementation decisions, configured the development environment and database, integrated the AI provider, connected authentication, implemented the credit management workflow, and tested the application. I also reviewed and adjusted AI-generated suggestions to ensure they worked with the actual project requirements.

### 4. Three Improvements with Another Two Hours

If I had another two hours to improve MelodyAI, I would focus on the following areas:

 1. Improve AI Generation Reliability

I would improve error handling, introduce request timeouts, and provide clearer feedback when the local AI model is unavailable or takes longer to respond. I would also refine loading states to make the generation process more user-friendly.

 2. Strengthen Credit Management

I would implement a credit reservation and refund mechanism around AI generation. This would prevent concurrent requests from unnecessarily consuming AI inference resources and ensure credits are restored when generation fails. I would also add automated tests for concurrent requests and credit transactions.

 3. Improve Automated Testing and Deployment Readiness

I would add automated tests covering authentication, lyrics generation, music prompt generation, credit deductions, and generation history. I would also improve deployment documentation and prepare a hosted AI inference configuration so the application can operate without relying on a locally running Ollama server.
