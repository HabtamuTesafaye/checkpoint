'use client'

export function RiskBadge({ level }: { level: string }) {
  const config: Record<string, { color: string; bg: string; border: string }> = {
    critical: { color: '#EF4444', bg: '#EF444415', border: '#EF444430' },
    high:     { color: '#F5A623', bg: '#F5A62315', border: '#F5A62340' },
    medium:   { color: '#EAB308', bg: '#EAB30815', border: '#EAB30830' },
    low:      { color: '#22C55E', bg: '#22C55E15', border: '#22C55E30' },
  }
  const c = config[level] || config.low

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] tracking-[0.12em] uppercase font-bold font-mono border"
      style={{ color: c.color, background: c.bg, borderColor: c.border }}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping" style={{ backgroundColor: c.color }} />
        <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ backgroundColor: c.color }} />
      </span>
      {level}
    </span>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: string; bg: string; border: string }> = {
    approved:      { color: '#22C55E', bg: '#22C55E15', border: '#22C55E30' },
    rejected:      { color: '#EF4444', bg: '#EF444415', border: '#EF444430' },
    auto_approved: { color: '#60A5FA', bg: '#60A5FA15', border: '#60A5FA30' },
    pending:       { color: '#F5A623', bg: '#F5A62315', border: '#F5A62340' },
    timed_out:     { color: '#5A6054', bg: '#5A605415', border: '#5A605430' },
  }
  const c = config[status] || config.pending
  const label = status.replace('_', '-').toUpperCase()

  return (
    <span
      className="inline-flex items-center px-2 py-0.5 text-[10px] tracking-[0.1em] uppercase font-bold font-mono border"
      style={{ color: c.color, background: c.bg, borderColor: c.border }}
    >
      {label}
    </span>
  )
}

export function relativeTime(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = Math.max(0, Math.floor((now - then) / 1000))

  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

export function waitingTime(dateStr: string): string {
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = Math.max(0, Math.floor((now - then) / 1000))

  const m = Math.floor(diff / 60)
  const s = diff % 60
  if (m === 0) return `${s}s`
  return `${m}m ${s}s`
}

export function durationStr(createdAt: string, decidedAt: string): string {
  const ms = new Date(decidedAt).getTime() - new Date(createdAt).getTime()
  if (ms < 1000) return 'instant'
  const s = Math.round(ms / 1000)
  if (s < 60) return `${s}s`
  return `${Math.floor(s / 60)}m ${s % 60}s`
}
