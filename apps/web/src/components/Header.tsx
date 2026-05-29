'use client'

export default function Header({ realtimeStatus }: { realtimeStatus: 'connected' | 'connecting' | 'disconnected' }) {
  const dotColor = realtimeStatus === 'connected' ? '#22C55E'
    : realtimeStatus === 'connecting' ? '#F5A623' : '#EF4444'
  const label = realtimeStatus === 'connected' ? 'REALTIME CONNECTED'
    : realtimeStatus === 'connecting' ? 'CONNECTING...' : 'DISCONNECTED'

  return (
    <header className="w-full border-b border-[#1A2018]">
      <div className="max-w-[960px] mx-auto px-4 py-4 flex items-center justify-between">
        {/* Left: Logo */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-10 flex items-center justify-center relative">
            <svg viewBox="0 0 36 40" width="36" height="40" fill="none">
              <polygon points="18,0 36,10 36,30 18,40 0,30 0,10" stroke="#F5A623" strokeWidth="1.5" fill="none" />
              <text x="18" y="24" textAnchor="middle" fill="#F5A623" fontSize="16" fontWeight="bold" fontFamily="monospace">‖</text>
            </svg>
          </div>
          <div>
            <div className="text-sm font-bold tracking-[0.2em] text-[#C8CFC4]">CHECKPOINT</div>
            <div className="text-[9px] tracking-[0.15em] text-[#3A4035] uppercase">Your AI. Your Rules.</div>
          </div>
        </div>

        {/* Right: Status + Project */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping" style={{ backgroundColor: dotColor }} />
              <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: dotColor }} />
            </span>
            <span className="text-[10px] tracking-[0.1em] text-[#3A4035] uppercase">{label}</span>
          </div>
          <div className="border border-[#1A2018] px-2 py-1 text-[10px] tracking-[0.1em] text-[#3A4035]">
            project: my-saas-agent
          </div>
        </div>
      </div>
    </header>
  )
}
