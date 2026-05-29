'use client'

type TabKey = 'pending' | 'audit' | 'policies'

export default function Tabs({
  activeTab, setActiveTab, pendingCount
}: {
  activeTab: TabKey
  setActiveTab: (t: TabKey) => void
  pendingCount: number
}) {
  const tabs: { key: TabKey; label: string; badge?: number }[] = [
    { key: 'pending', label: 'PENDING', badge: pendingCount },
    { key: 'audit', label: 'AUDIT LOG' },
    { key: 'policies', label: 'POLICIES' },
  ]

  return (
    <div className="w-full border-b border-[#1A2018]">
      <div className="max-w-[960px] mx-auto px-4 flex gap-0">
        {tabs.map(tab => {
          const isActive = activeTab === tab.key
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-[11px] tracking-[0.15em] uppercase font-mono font-semibold transition-colors relative ${
                isActive ? 'text-[#F5A623]' : 'text-[#3A4035] hover:text-[#5A6054]'
              }`}
              style={isActive ? { background: '#F5A62308' } : undefined}
            >
              {tab.label}
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="ml-2 px-1.5 py-0.5 text-[9px] font-bold border"
                  style={{
                    color: '#F5A623',
                    borderColor: '#F5A62340',
                    background: '#F5A62315',
                  }}
                >
                  {tab.badge}
                </span>
              )}
              {isActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#F5A623]" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
