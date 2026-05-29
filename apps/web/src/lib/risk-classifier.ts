/**
 * Simple risk classifier — keyword-based fallback.
 * For hackathon: no Gemini call, just keyword matching.
 */

const CRITICAL_KEYWORDS = ['production', 'delete', 'drop', 'destroy', 'remove all', 'wipe', 'deploy', 'migration']
const HIGH_KEYWORDS = ['update', 'modify', 'send', 'email', 'campaign', 'payment', 'transfer']
const MEDIUM_KEYWORDS = ['create', 'insert', 'add', 'change', 'edit']

export function classifyRisk(question: string, context: Record<string, any> = {}): string {
  // Explicit risk from context wins
  if (context.risk) return context.risk

  const text = `${question} ${JSON.stringify(context)}`.toLowerCase()

  // Check for critical keywords
  if (CRITICAL_KEYWORDS.some(k => text.includes(k))) return 'critical'
  if (context.environment === 'production') return 'critical'
  if (context.reversible === false) return 'high'

  // Check for high keywords
  if (HIGH_KEYWORDS.some(k => text.includes(k))) return 'high'

  // Check for medium keywords
  if (MEDIUM_KEYWORDS.some(k => text.includes(k))) return 'medium'

  return 'low'
}
