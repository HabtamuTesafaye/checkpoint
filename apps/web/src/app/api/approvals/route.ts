import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { classifyRisk } from '@/lib/risk-classifier'
import { sendWhatsApp } from '@/lib/whatsapp'
import { sendTelegram } from '@/lib/telegram'
import { sendEmail } from '@/lib/resend'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { question, context, channel, agent_id, project_id } = body

    const risk_level = classifyRisk(question, context || {})

    const { data, error } = await supabase
      .from('approvals')
      .insert([
        {
          question,
          context: context || {},
          risk_level,
          channel: channel || 'dashboard',
          agent_id: agent_id || 'unknown',
          project_id: project_id || 'default',
          status: 'pending',
        }
      ])
      .select()
      .single()

    if (error) {
      console.error('Error inserting approval:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Send notifications based on channel
    const approval = { id: data.id, question, risk_level, context: context || {} }
    const ch = channel || 'whatsapp'

    if (ch === 'whatsapp' || ch === 'all') {
      sendWhatsApp(approval).catch(console.error)
    }
    if (ch === 'telegram' || ch === 'all') {
      sendTelegram(approval).catch(console.error)
    }
    if (ch === 'email' || ch === 'all') {
      sendEmail(approval).catch(console.error)
    }

    return NextResponse.json({ success: true, approval: data })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    console.error('Error in POST /api/approvals:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('approvals')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ approvals: data })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
