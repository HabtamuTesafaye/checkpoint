const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || ''
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || ''

export async function sendTelegram(approval: {
  id: string
  question: string
  risk_level: string
  context: Record<string, any>
}) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.warn('[Telegram] Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID')
    return false
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  const approveUrl = `${baseUrl}/approve/${approval.id}?action=approve`
  const rejectUrl = `${baseUrl}/approve/${approval.id}?action=reject`

  const message =
    `⏸ *Checkpoint Approval Needed*\n\n` +
    `*Question:* ${approval.question}\n` +
    `*Risk:* ${(approval.risk_level || 'low').toUpperCase()}\n` +
    `*Environment:* ${approval.context?.environment || 'unknown'}\n\n` +
    `[✅ Approve](${approveUrl})  |  [❌ Reject](${rejectUrl})`

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [[
              { text: '✅ Approve', url: approveUrl },
              { text: '❌ Reject', url: rejectUrl }
            ]]
          }
        })
      }
    )
    return res.ok
  } catch (err) {
    console.error('[Telegram] Failed to send:', err)
    return false
  }
}
