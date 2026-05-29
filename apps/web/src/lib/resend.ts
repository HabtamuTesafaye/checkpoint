const RESEND_API_KEY = process.env.RESEND_API_KEY || ''
const RESEND_FROM = process.env.RESEND_FROM || 'Checkpoint <onboarding@resend.dev>'
const RESEND_TO = process.env.RESEND_TO || ''

export async function sendEmail(approval: {
  id: string
  question: string
  risk_level: string
  context: Record<string, any>
}) {
  if (!RESEND_API_KEY || !RESEND_TO) {
    console.warn('[Resend] Missing RESEND_API_KEY or RESEND_TO')
    return false
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const approveUrl = `${baseUrl}/approve/${approval.id}?action=approve`
  const rejectUrl = `${baseUrl}/approve/${approval.id}?action=reject`

  const riskColor: Record<string, string> = {
    critical: '#EF4444',
    high: '#F5A623',
    medium: '#EAB308',
    low: '#22C55E',
  }

  const color = riskColor[approval.risk_level] || '#F5A623'

  const html = `
    <div style="font-family: 'Courier New', monospace; background: #060807; color: #C8CFC4; padding: 32px; max-width: 600px;">
      <div style="border: 1px solid #1A2018; padding: 24px;">
        <h1 style="margin: 0 0 8px; font-size: 14px; letter-spacing: 0.15em; color: #5A6054;">⏸ CHECKPOINT APPROVAL NEEDED</h1>
        <p style="font-size: 16px; margin: 0 0 16px; color: #C8CFC4;">${approval.question}</p>
        <div style="display: inline-block; padding: 2px 10px; border: 1px solid ${color}; color: ${color}; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase;">
          ● ${(approval.risk_level || 'low').toUpperCase()}
        </div>
        <div style="margin-top: 24px;">
          <a href="${approveUrl}" style="display: inline-block; padding: 12px 32px; border: 1px solid #22C55E30; color: #22C55E; background: #22C55E15; text-decoration: none; font-family: monospace; font-size: 13px; letter-spacing: 0.1em; margin-right: 12px;">✅ APPROVE</a>
          <a href="${rejectUrl}" style="display: inline-block; padding: 12px 32px; border: 1px solid #EF444430; color: #EF4444; background: #EF444415; text-decoration: none; font-family: monospace; font-size: 13px; letter-spacing: 0.1em;">❌ REJECT</a>
        </div>
      </div>
      <p style="font-size: 10px; color: #3A4035; margin-top: 16px;">CHECKPOINT v0.1.0 · YOUR AI. YOUR RULES.</p>
    </div>
  `

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: RESEND_FROM,
        to: [RESEND_TO],
        subject: `⏸ Checkpoint: ${approval.question}`,
        html
      })
    })
    return res.ok
  } catch (err) {
    console.error('[Resend] Failed to send:', err)
    return false
  }
}
