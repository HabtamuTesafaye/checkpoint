const CALLMEBOT_PHONE = process.env.CALLMEBOT_PHONE || ''
const CALLMEBOT_API_KEY = process.env.CALLMEBOT_API_KEY || ''

export async function sendWhatsApp(approval: {
  id: string
  question: string
  risk_level: string
  context: Record<string, any>
}) {
  if (!CALLMEBOT_PHONE || !CALLMEBOT_API_KEY) {
    console.warn('[WhatsApp] Missing CALLMEBOT_PHONE or CALLMEBOT_API_KEY')
    return false
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const approveUrl = `${baseUrl}/approve/${approval.id}?action=approve`
  const rejectUrl = `${baseUrl}/approve/${approval.id}?action=reject`

  const message = encodeURIComponent(
    `⏸ Checkpoint Approval Needed\n\n` +
    `Question: ${approval.question}\n` +
    `Risk: ${(approval.risk_level || 'low').toUpperCase()}\n` +
    `Environment: ${approval.context?.environment || 'unknown'}\n\n` +
    `✅ Approve: ${approveUrl}\n` +
    `❌ Reject: ${rejectUrl}`
  )

  try {
    const res = await fetch(
      `https://api.callmebot.com/whatsapp.php?phone=${CALLMEBOT_PHONE}&text=${message}&apikey=${CALLMEBOT_API_KEY}`
    )
    return res.ok
  } catch (err) {
    console.error('[WhatsApp] Failed to send:', err)
    return false
  }
}
