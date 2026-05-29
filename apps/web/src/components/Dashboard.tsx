'use client'

import { useState, useEffect, useCallback } from 'react'
import { supabaseBrowser } from '@/lib/supabase-browser'
import Header from './Header'
import StatsBar from './StatsBar'
import Tabs from './Tabs'
import PendingTab from './PendingTab'
import AuditTab from './AuditTab'
import PoliciesTab from './PoliciesTab'
import Footer from './Footer'

export interface Approval {
  id: string
  question: string
  context: Record<string, any>
  status: string
  reason: string | null
  decided_by: string | null
  decided_at: string | null
  created_at: string
  expires_at: string | null
  risk_level: string
  channel: string | null
  agent_id: string | null
  project_id: string | null
}

export default function Dashboard() {
  const [approvals, setApprovals] = useState<Approval[]>([])
  const [activeTab, setActiveTab] = useState<'pending' | 'audit' | 'policies'>('pending')
  const [realtimeStatus, setRealtimeStatus] = useState<'connected' | 'connecting' | 'disconnected'>('connecting')

  const pending = approvals.filter(a => a.status === 'pending')
  const decided = approvals.filter(a => a.status !== 'pending')
  const approvedToday = decided.filter(a => {
    if (!a.decided_at) return false
    const today = new Date().toISOString().split('T')[0]
    return a.decided_at.startsWith(today) && a.status === 'approved'
  })
  const autoApproved = decided.filter(a => a.status === 'auto_approved')
  const avgMs = decided.length > 0
    ? Math.round(decided.reduce((sum, a) => {
        if (!a.decided_at || !a.created_at) return sum
        return sum + (new Date(a.decided_at).getTime() - new Date(a.created_at).getTime())
      }, 0) / decided.length)
    : 0

  const fetchApprovals = useCallback(async () => {
    try {
      const res = await fetch('/api/approvals')
      const json = await res.json()
      if (json.approvals) setApprovals(json.approvals)
    } catch (err) {
      console.error('Failed to fetch approvals:', err)
    }
  }, [])

  useEffect(() => {
    fetchApprovals()

    const channel = supabaseBrowser
      .channel('approvals-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'approvals' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setApprovals(prev => [payload.new as Approval, ...prev])
        } else if (payload.eventType === 'UPDATE') {
          setApprovals(prev => prev.map(a => a.id === (payload.new as Approval).id ? payload.new as Approval : a))
        }
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setRealtimeStatus('connected')
        else if (status === 'CHANNEL_ERROR') setRealtimeStatus('disconnected')
        else setRealtimeStatus('connecting')
      })

    return () => { supabaseBrowser.removeChannel(channel) }
  }, [fetchApprovals])

  return (
    <div className="min-h-screen flex flex-col">
      <Header realtimeStatus={realtimeStatus} />
      <StatsBar
        pendingCount={pending.length}
        approvedToday={approvedToday.length}
        autoApproved={autoApproved.length}
        avgMs={avgMs}
      />
      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} pendingCount={pending.length} />
      <main className="flex-1 w-full max-w-[960px] mx-auto px-4 py-4">
        {activeTab === 'pending' && <PendingTab approvals={pending} onUpdate={fetchApprovals} />}
        {activeTab === 'audit' && <AuditTab approvals={decided} />}
        {activeTab === 'policies' && <PoliciesTab />}
      </main>
      <Footer />
    </div>
  )
}
