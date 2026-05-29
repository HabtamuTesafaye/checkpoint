import { createClient, SupabaseClient } from '@supabase/supabase-js'

export interface CheckpointResult {
  approved: boolean;
  rejected: boolean;
  reason?: string;
  decided_by?: string;
  decided_at?: string;
  approval_id?: string;
  duration_ms?: number;
}

export class Checkpoint {
  private supabase: SupabaseClient;

  constructor(options: { apiKey?: string, url?: string, config?: string } = {}) {
    const url = options.url || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
    const key = options.apiKey || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
    
    if (!url || !key) {
      throw new Error("Supabase URL and Key must be provided or in environment.");
    }
    this.supabase = createClient(url, key);
  }

  async ask(question: string, context: Record<string, any> = {}): Promise<CheckpointResult> {
    const risk_level = context.risk || 'low';

    const { data: insertData, error: insertError } = await this.supabase
      .from('approvals')
      .insert({
        question,
        context,
        risk_level,
        status: 'pending'
      })
      .select()
      .single();

    if (insertError) {
      throw new Error(`Failed to create approval: ${insertError.message}`);
    }

    const approval_id = insertData.id;

    return new Promise((resolve) => {
      const channelName = `approval_${approval_id}`;
      const channel = this.supabase.channel(channelName);
      
      channel.on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'approvals', filter: `id=eq.${approval_id}` },
        (payload) => {
          const newRecord = payload.new as any;
          if (newRecord.status === 'approved' || newRecord.status === 'rejected') {
            channel.unsubscribe();
            
            let duration_ms = 0;
            if (newRecord.created_at && newRecord.decided_at) {
              duration_ms = new Date(newRecord.decided_at).getTime() - new Date(newRecord.created_at).getTime();
            }

            resolve({
              approved: newRecord.status === 'approved',
              rejected: newRecord.status === 'rejected',
              reason: newRecord.reason,
              decided_by: newRecord.decided_by,
              decided_at: newRecord.decided_at,
              approval_id: newRecord.id,
              duration_ms
            });
          }
        }
      ).subscribe();
    });
  }
}
