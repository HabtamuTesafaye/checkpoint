import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

let supabaseBrowser: SupabaseClient

if (supabaseUrl && supabaseAnonKey) {
  supabaseBrowser = createClient(supabaseUrl, supabaseAnonKey)
} else {
  // Dummy client for dev without credentials
  supabaseBrowser = {
    channel: () => ({
      on: function() { return this },
      subscribe: (cb?: (s: string) => void) => { cb?.('CHANNEL_ERROR'); return {} },
    }),
    removeChannel: () => Promise.resolve('ok'),
  } as unknown as SupabaseClient
}

export { supabaseBrowser }
