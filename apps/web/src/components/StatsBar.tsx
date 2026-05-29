'use client'

function formatMs(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  const s = Math.round(ms / 1000)
  if (s < 60) return `${s}s`
  return `${Math.floor(s / 60)}m ${s % 60}s`
}

export default function StatsBar({
  pendingCount, approvedToday, autoApproved, avgMs
}: {
  pendingCount: number
  approvedToday: number
  autoApproved: number
  avgMs: number
}) {
  const stats = [
    { label: 'PENDING', value: pendingCount, color: '#F5A623' },
    { label: 'APPROVED TODAY', value: approvedToday, color: '#22C55E' },
    { label: 'AUTO-APPROVED', value: autoApproved, color: '#60A5FA' },
    { label: 'AVG RESPONSE', value: formatMs(avgMs), color: '#5A6054' },
  ]

  return (
    <div className="w-full border-b border-[#1A2018]">
      <div className="max-w-[960px] mx-auto px-4 py-3 grid grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className={`flex flex-col items-center ${i < 3 ? 'border-r border-[#1A2018]' : ''}`}
          >
            <div className="text-[9px] tracking-[0.15em] text-[#3A4035] uppercase mb-1">{stat.label}</div>
            <div className="text-lg font-bold font-mono" style={{ color: stat.color }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
