<div align="center">
  <h1>Checkpoint ‖</h1>
  <p><strong>The Human-in-the-Loop Control Layer for Autonomous AI Agents</strong></p>
  <p><i>Your AI. Your rules.</i></p>
</div>

---

## ⚡ The Problem

Developers and enterprises are deploying AI agents with real system access—databases, APIs, production environments. As these agents become more autonomous, they invoke a quiet anxiety: *What if the agent makes a destructive decision?*

Current solutions force you into vendor lock-in (LangGraph, CrewAI) or require you to manually scaffold complex websocket servers and notification handlers just to manage async human approvals.

## 🛡️ The Solution

**Checkpoint** is a standalone, framework-agnostic execution infrastructure that gives any AI agent the ability to pause execution, request human approval, and resume instantly.

It is **one function call** that stops the agent, fires a notification (via WhatsApp, Telegram, or Email), and uses Supabase Realtime to resume the exact execution context the millisecond a human approves or rejects the action via a dedicated mission-control dashboard.

---

## 🚀 Features

- **Instant Resume**: Agents pause and await approval via Supabase Realtime subscriptions. No polling.
- **Universal Compatibility**: Works seamlessly with raw Python, LangChain, CrewAI, or custom loops.
- **Multi-Channel Notifications**: Real-time alerts via **WhatsApp**, **Telegram**, and **Email**.
- **Mission Control Dashboard**: A dense, high-performance UI designed for engineers to manage and audit pending operations.
- **Granular Audit Log**: Every decision is cryptographically tied to who approved it, when, and why.
- **Dynamic Policy Engine**: Auto-approve low-risk actions, demand human review for critical environments (e.g., `production`).

---

## 🏗️ Architecture

```text
┌─────────────────────────────────────────────────┐
│              AGENT (Python or JS)               │
│   result = await checkpoint.ask(question, ctx)  │
└──────────────────┬──────────────────────────────┘
                   │ POST /approvals
                   ▼
┌─────────────────────────────────────────────────┐
│           CHECKPOINT API (Next.js)              │
│  1. Creates approval record in Supabase         │
│  2. Routes notification to correct channel      │
└────────┬─────────────────┬───────────────────────┘
         │                 │
         ▼                 ▼
┌────────────────┐  ┌──────────────────────────────┐
│  Supabase DB   │  │  Notification Router         │
│  + Realtime    │  │  WhatsApp / Telegram / Email │
└────────┬───────┘  └──────────────────────────────┘
         │
         ▼ Realtime event fires on decision
┌─────────────────────────────────────────────────┐
│              AGENT RESUMES                      │
│  Continues from exact point of pause            │
└─────────────────────────────────────────────────┘
```

---

## 📦 Quick Start

### 1. Database Setup (Supabase)
Create a new project on [Supabase](https://supabase.com). In the SQL Editor, execute the schema migration to create the approvals table and enable realtime:

```bash
cat supabase-schema.sql
# Run the contents in your Supabase SQL Editor
```

### 2. Environment Configuration
Copy the environment template and fill in your Supabase and notification provider credentials:

```bash
cd apps/web
cp .env.local.example .env.local
```

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Anon Key for realtime dashboard connections |
| `SUPABASE_SERVICE_ROLE_KEY` | Service Role Key for server-side API writes |
| `TELEGRAM_BOT_TOKEN` | Token from @BotFather for Telegram notifications |
| `RESEND_API_KEY` | Resend API Key for email notifications |

### 3. Run the Dashboard
```bash
cd apps/web
npm install
npm run dev
```
The dashboard will be available at `http://localhost:3000/dashboard`.

---

## 💻 SDK Usage

The SDK is intentionally designed to be zero-config for the developer executing the agent.

### Python SDK
```python
import asyncio
from checkpoint import Checkpoint

async def run_agent():
    cp = Checkpoint() # Auto-loads credentials from env
    
    # 1. Agent does some work...
    print("Preparing production deployment...")
    
    # 2. Agent pauses for human review
    result = await cp.ask(
        question="Deploy bug fix to production payments system?",
        context={
            "environment": "production",
            "risk": "critical",
            "reversible": False,
            "channel": "telegram"
        }
    )

    # 3. Agent resumes instantly based on decision
    if result.approved:
        print(f"Approved by {result.decided_by}. Deploying...")
    else:
        print(f"Rejected. Reason: {result.reason}")

asyncio.run(run_agent())
```

### TypeScript / JavaScript SDK
```typescript
import { Checkpoint } from 'checkpointai'

const cp = new Checkpoint()

const result = await cp.ask('Drop the legacy users table?', {
    risk: 'critical',
    environment: 'production',
    channel: 'whatsapp'
})

if (result.approved) {
    await db.dropTable('users_legacy')
}
```

---

## 🛠️ Built With

- **Frontend Core**: Next.js 14 (App Router), React 19
- **Aesthetic**: TailwindCSS, JetBrains Mono, Geist Sans
- **Infrastructure**: Supabase (PostgreSQL + Realtime websockets)
- **Notifications**: Telegram Bot API, CallMeBot (WhatsApp), Resend (Email)
