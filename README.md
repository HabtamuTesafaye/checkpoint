# Checkpoint ‖

**Your AI. Your rules.**

The human-in-the-loop control layer for AI agents. One function call pauses any agent, sends a WhatsApp/Telegram notification, and resumes when a human approves.

---

## Quick Start

### 1. Set up Supabase

Create a [Supabase](https://supabase.com) project and run `supabase-schema.sql` in the SQL Editor.

### 2. Configure environment

```bash
cp apps/web/.env.local.example apps/web/.env.local
# Fill in your Supabase URL, anon key, and service role key
```

### 3. Run the dashboard

```bash
cd apps/web
npm install
npm run dev
```

### 4. Use the SDK

**Python:**
```python
from checkpoint import Checkpoint

cp = Checkpoint()
result = await cp.ask(
    question="Deploy to production?",
    context={"risk": "critical", "environment": "production"}
)

if result.approved:
    deploy()
```

**JavaScript:**
```typescript
import { Checkpoint } from 'checkpointai'

const cp = new Checkpoint({ apiKey: process.env.SUPABASE_KEY })
const result = await cp.ask('Send campaign to 200k users?', { risk: 'high' })

if (result.approved) await sendCampaign()
```

---

## Architecture

```
Agent → POST /api/approvals → Supabase DB
                              → WhatsApp / Telegram / Email notification
SDK subscribes to Supabase Realtime
Human approves → DB updates → Realtime fires → SDK resolves → Agent continues
```

## Notification Channels

| Channel | Provider | Status |
|---------|----------|--------|
| WhatsApp | CallMeBot | ✅ Ready |
| Telegram | Bot API | ✅ Ready |
| Email | Resend | ✅ Ready |
| Slack | — | 🔜 Coming soon |

## Tech Stack

- **Frontend + API**: Next.js 14 App Router
- **Styling**: Tailwind CSS
- **Database**: Supabase PostgreSQL + Realtime
- **SDKs**: Python + TypeScript

## License

MIT
