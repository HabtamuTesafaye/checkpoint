'use client'

export default function Footer() {
  return (
    <footer className="w-full border-t border-[#1A2018] mt-auto">
      <div className="max-w-[960px] mx-auto px-4 py-3 flex items-center justify-between">
        <span className="text-[10px] tracking-[0.1em] text-[#1E2A1A] font-mono uppercase">
          Checkpoint v0.1.0 · Open Source SDK · MIT License
        </span>
        <span className="text-[10px] tracking-[0.1em] text-[#1E2A1A] font-mono uppercase">
          Powered by Supabase Realtime
        </span>
      </div>
    </footer>
  )
}
