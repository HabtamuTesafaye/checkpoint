'use client'

import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'

export default function ApprovePage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const id = params.id as string
  const action = searchParams.get('action') || 'approve'

  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const decide = async () => {
      try {
        const res = await fetch(`/api/approvals/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: action === 'reject' ? 'rejected' : 'approved',
            decided_by: 'human (via link)',
          })
        })

        if (res.ok) {
          setState('success')
          setMessage(action === 'reject' ? 'REJECTED' : 'APPROVED')
        } else {
          setState('error')
          setMessage('Failed to process decision')
        }
      } catch {
        setState('error')
        setMessage('Network error')
      }
    }

    decide()
  }, [id, action])

  const isApproved = action !== 'reject'

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#060807' }}>
      <div className="border border-[#1A2018] p-12 text-center max-w-md w-full" style={{ background: '#0D110C' }}>
        {state === 'loading' && (
          <>
            <div className="text-xs tracking-[0.2em] uppercase text-[#5A6054] mb-4">PROCESSING</div>
            <div className="text-sm font-mono text-[#C8CFC4]">Submitting your decision...</div>
          </>
        )}
        {state === 'success' && (
          <>
            <div
              className="text-4xl mb-4"
              style={{ color: isApproved ? '#22C55E' : '#EF4444' }}
            >
              {isApproved ? '✓' : '✕'}
            </div>
            <div
              className="text-xl font-bold tracking-[0.15em] font-mono mb-2"
              style={{ color: isApproved ? '#22C55E' : '#EF4444' }}
            >
              {message}
            </div>
            <div className="text-xs text-[#5A6054] tracking-[0.1em] uppercase mt-4">
              Decision logged · You can close this tab
            </div>
          </>
        )}
        {state === 'error' && (
          <>
            <div className="text-4xl mb-4 text-[#EF4444]">!</div>
            <div className="text-sm font-mono text-[#EF4444] mb-2">{message}</div>
            <div className="text-xs text-[#5A6054] tracking-[0.1em] uppercase mt-4">
              This approval may have already been decided
            </div>
          </>
        )}
        <div className="mt-8 text-[10px] text-[#1E2A1A] tracking-[0.15em] uppercase">
          CHECKPOINT v0.1.0
        </div>
      </div>
    </div>
  )
}
