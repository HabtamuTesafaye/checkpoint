'use client'

const SAMPLE_CONFIG = {
  project: "my-saas-agent",
  policies: [
    { if: "risk == critical", action: "ask" },
    { if: "environment == production", action: "ask" },
    { if: "risk == low", action: "auto_approve" },
    { if: "action contains delete", action: "ask" },
  ],
  channel: "whatsapp",
  approver: "+251912345678",
  timeout: 3600,
  on_timeout: "reject",
}

function SyntaxJSON({ data }: { data: unknown }) {
  const json = JSON.stringify(data, null, 2)
  const lines = json.split('\n')
  return (
    <pre className="text-xs font-mono leading-relaxed overflow-x-auto">
      {lines.map((line, i) => {
        const highlighted = line
          .replace(/"([^"]+)":/g, '<key>"$1"</key>:')
          .replace(/: "([^"]+)"/g, ': <str>"$1"</str>')
          .replace(/: (\d+)/g, ': <num>$1</num>')
          .replace(/: (true|false)/g, ': <bool>$1</bool>')
        return (
          <div key={i} dangerouslySetInnerHTML={{ __html:
            highlighted
              .replace(/<key>/g, '<span style="color:#3A4035">')
              .replace(/<\/key>/g, '</span>')
              .replace(/<str>/g, '<span style="color:#22C55E">')
              .replace(/<\/str>/g, '</span>')
              .replace(/<num>/g, '<span style="color:#60A5FA">')
              .replace(/<\/num>/g, '</span>')
              .replace(/<bool>/g, '<span style="color:#F5A623">')
              .replace(/<\/bool>/g, '</span>')
          }} />
        )
      })}
    </pre>
  )
}

export default function PoliciesTab() {
  const rules = SAMPLE_CONFIG.policies

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-[10px] tracking-[0.1em] text-[#3A4035] uppercase font-mono">
          Reading from checkpoint.config.json
        </div>
        <span className="px-2 py-0.5 text-[10px] tracking-[0.1em] uppercase font-bold font-mono border"
          style={{ color: '#F5A623', borderColor: '#F5A62340', background: '#F5A62315' }}>
          BETA
        </span>
      </div>

      {/* Rules table */}
      <div className="border border-[#1A2018] mb-6" style={{ background: '#0D110C' }}>
        {rules.map((rule, i) => {
          const isAsk = rule.action === 'ask'
          return (
            <div key={i} className={`px-4 py-3 flex items-center gap-3 text-xs font-mono ${i < rules.length - 1 ? 'border-b border-[#1A2018]' : ''}`}>
              <span className="relative flex h-2 w-2">
                <span className="relative inline-flex rounded-full h-2 w-2" style={{ backgroundColor: '#22C55E' }} />
              </span>
              <span className="text-[#5A6054]">if</span>
              <span style={{ color: '#60A5FA' }}>{rule.if}</span>
              <span className="text-[#5A6054]">→</span>
              <span style={{ color: isAsk ? '#F5A623' : '#22C55E' }}>{rule.action.toUpperCase()}</span>
            </div>
          )
        })}
      </div>

      {/* Raw JSON */}
      <div className="border border-[#1A2018] p-4" style={{ background: '#080A07' }}>
        <div className="text-[9px] tracking-[0.15em] text-[#3A4035] uppercase mb-3">RAW CONFIG</div>
        <SyntaxJSON data={SAMPLE_CONFIG} />
      </div>
    </div>
  )
}
