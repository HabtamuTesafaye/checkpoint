import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const { id } = await params;
    const body = await req.json()
    const { status, reason, decided_by } = body

    if (!['approved', 'rejected'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('approvals')
      .update({
        status,
        reason,
        decided_by: decided_by || 'human',
        decided_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Error updating approval:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, approval: data })
  } catch (error: any) {
    console.error('Error in PATCH /api/approvals/[id]:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
