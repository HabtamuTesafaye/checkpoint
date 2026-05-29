'use client'

import type { Approval } from './Dashboard'
import { RiskBadge, StatusBadge, relativeTime, durationStr } from './Badges'

export default function AuditTab({ approvals }: { approvals: Approval[] }) {
  if (approvals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-[11px] tracking-[0.2em] text-[#3A4035] uppercase mb-1">NO DECISIONS YET</div>
        <div className="text-[10px] text-[#1E2A1A]">Approve or reject a pending request to see it here.</div>
      </div>
    )
  }

  return (
    <div>
      <table className="w-full text-xs font-mono">
        <thead>
          <tr className="border-b border-[#1A2018]">
            <th className="text-left py-2 text-[9px] tracking-[0.15em] text-[#3A4035] uppercase font-normal">Question</th>
            <th className="text-left py-2 text-[9px] tracking-[0.15em] text-[#3A4035] uppercase font-normal w-24">Risk</th>
            <th className="text-left py-2 text-[9px] tracking-[0.15em] text-[#3A4035] uppercase font-normal w-28">Status</th>
            <th className="text-left py-2 text-[9px] tracking-[0.15em] text-[#3A4035] uppercase font-normal w-20">Decided By</th>
            <th className="text-left py-2 text-[9px] tracking-[0.15em] text-[#3A4035] uppercase font-normal w-16">Time</th>
            <th className="text-left py-2 text-[9px] tracking-[0.15em] text-[#3A4035] uppercase font-normal w-20">When</th>
          </tr>
        </thead>
        <tbody>
          {approvals.slice(0, 20).map((a, i) => (
            <tr
              key={a.id}
              className="border-b border-[#1A2018] transition-colors hover:bg-[#111510]"
              style={{ background: i % 2 === 1 ? '#0A0D09' : 'transparent' }}
            >
              <td className="py-3 pr-4">
                <div className="text-[#C8CFC4] truncate max-w-[300px]">{a.question}</div>
                <div className="text-[10px] text-[#3A4035] mt-0.5">{a.agent_id || 'unknown'} · {a.id.substring(0, 8)}</div>
              </td>
              <td className="py-3"><RiskBadge level={a.risk_level} /></td>
              <td className="py-3"><StatusBadge status={a.status} /></td>
              <td className="py-3 text-[#5A6054]">{a.decided_by || '—'}</td>
              <td className="py-3 text-[#5A6054]">
                {a.status === 'auto_approved' ? 'instant' : a.decided_at ? durationStr(a.created_at, a.decided_at) : '—'}
              </td>
              <td className="py-3 text-[#3A4035]">
                {a.decided_at ? relativeTime(a.decided_at) : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="text-center py-4 text-[10px] tracking-[0.1em] text-[#3A4035] uppercase">
        Showing last {Math.min(approvals.length, 20)} decisions · Export as CSV
      </div>
    </div>
  )
}
