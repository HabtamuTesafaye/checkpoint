'use client'

import { useState, useEffect } from 'react'
import type { Approval } from './Dashboard'
import { RiskBadge, waitingTime } from './Badges'

function LiveTimer({ createdAt }: { createdAt: string }) {
  const [time, setTime] = useState(waitingTime(createdAt))
  useEffect(() => {
    const interval = setInterval(() => setTime(waitingTime(createdAt)), 1000)
    return () => clearInterval(interval)
  }, [createdAt])
  return <span className="text-[11px] font-mono" style={{ color: '#F5A623' }}>⏳ waiting {time}</span>
}

function ContextValue({ value }: { value: unknown }) {
  if (value === 'production') return <span style={{ color: '#EF4444' }}>{String(value)}</span>
  if (value === false) return <span style={{ color: '#EF4444' }}>false</span>
  if (value === true) return <span style={{ color: '#22C55E' }}>true</span>
  if (typeof value === 'number') return <span style={{ color: '#60A5FA' }}>{value}</span>
  return <span className="text-[#5A6054]">{String(value)}</span>
}

function ApprovalCard({ approval, onUpdate }: { approval: Approval; onUpdate: () => void }) {
  const [deciding, setDeciding] = useState<'approve' | 'reject' | null>(null)
  const [decided, setDecided] = useState<'approved' | 'rejected' | null>(null)

  const handleDecision = async (status: 'approved' | 'rejected') => {
    setDeciding(status === 'approved' ? 'approve' : 'reject')
    try {
      await fetch(`/api/approvals/${approval.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, decided_by: 'you' }),
      })
      setDecided(status)
      setTimeout(() => onUpdate(), 1500)
    } catch {
      setDeciding(null)
    }
  }

  if (decided) {
    const isApproved = decided === 'approved'
    return (
      <div className="border border-[#1A2018] mb-3" style={{ background: '#0D110C' }}>
        <div className="px-4 py-6 text-center">
          <span className="text-sm font-mono font-bold tracking-[0.1em]" style={{ color: isApproved ? '#22C55E' : '#EF4444' }}>
            {isApproved ? '✓ APPROVED' : '✕ REJECTED'} — Decision logged
          </span>
        </div>
      </div>
    )
  }

  const ctx = approval.context || {}

  return (
    <div className="border border-[#1A2018] mb-3" style={{ background: '#0D110C' }}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#1A2018]">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <RiskBadge level={approval.risk_level} />
          {approval.agent_id && (
            <span className="px-2 py-0.5 text-[10px] tracking-[0.1em] text-[#3A4035] border border-[#1A2018] font-mono">
              {approval.agent_id}
            </span>
          )}
          {approval.channel && (
            <span className="px-2 py-0.5 text-[10px] tracking-[0.1em] text-[#3A4035] border border-[#1A2018] font-mono">
              {approval.channel}
            </span>
          )}
          <span className="ml-auto">
            <LiveTimer createdAt={approval.created_at} />
          </span>
        </div>
        <div className="text-sm font-mono text-[#C8CFC4]">{approval.question}</div>
        <div className="text-[10px] text-[#3A4035] font-mono mt-1">
          {approval.id.substring(0, 8)}
        </div>
      </div>

      {/* Context */}
      {Object.keys(ctx).length > 0 && (
        <div className="px-4 py-3 border-b border-[#1A2018]" style={{ background: '#080A07' }}>
          <div className="text-[9px] tracking-[0.15em] text-[#3A4035] uppercase mb-2">CONTEXT</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1">
            {Object.entries(ctx).map(([key, val]) => (
              <div key={key} className="flex gap-2 text-xs font-mono">
                <span className="text-[#3A4035]">{key}:</span>
                <ContextValue value={val} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="px-4 py-3 grid grid-cols-2 gap-3">
        <button
          onClick={() => handleDecision('approved')}
          disabled={deciding !== null}
          className="py-2.5 text-xs font-mono font-bold tracking-[0.12em] uppercase border transition-colors cursor-pointer disabled:opacity-50"
          style={{
            color: '#22C55E',
            background: '#22C55E10',
            borderColor: '#22C55E30',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#22C55E20' }}
          onMouseLeave={e => { e.currentTarget.style.background = '#22C55E10' }}
        >
          {deciding === 'approve' ? 'APPROVING...' : 'APPROVE'}
        </button>
        <button
          onClick={() => handleDecision('rejected')}
          disabled={deciding !== null}
          className="py-2.5 text-xs font-mono font-bold tracking-[0.12em] uppercase border transition-colors cursor-pointer disabled:opacity-50"
          style={{
            color: '#EF4444',
            background: '#EF444410',
            borderColor: '#EF444430',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#EF444420' }}
          onMouseLeave={e => { e.currentTarget.style.background = '#EF444410' }}
        >
          {deciding === 'reject' ? 'REJECTING...' : 'REJECT'}
        </button>
      </div>
    </div>
  )
}

export default function PendingTab({ approvals, onUpdate }: { approvals: Approval[]; onUpdate: () => void }) {
  if (approvals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="text-5xl text-[#1E2A1A] font-mono font-bold mb-4">‖</div>
        <div className="text-[11px] tracking-[0.2em] text-[#3A4035] uppercase mb-1">NO PENDING APPROVALS</div>
        <div className="text-[10px] text-[#1E2A1A]">Your agents are quiet.</div>
      </div>
    )
  }

  return (
    <div>
      {approvals.map(a => (
        <ApprovalCard key={a.id} approval={a} onUpdate={onUpdate} />
      ))}
    </div>
  )
}
