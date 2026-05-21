"use client"

export function LoginBanner() {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#FAFAFA]">
      {/* Dot grid background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-50"
        style={{
          backgroundImage: "radial-gradient(rgba(0,0,0,0.2) 1.1px, transparent 1.4px)",
          backgroundSize: "24px 24px",
          maskImage: "radial-gradient(ellipse at 50% 45%, #000 20%, transparent 92%)",
          WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, #000 20%, transparent 92%)",
        }}
      />

      {/* Header */}
      <header className="absolute top-10 left-14 right-14 flex items-center justify-end z-10">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-black/8 bg-white/70 backdrop-blur-sm text-xs font-medium text-[#1B1B1C] tracking-wide">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shadow-[0_0_0_3px_rgba(22,163,74,0.18)] animate-pulse" />
          Live
        </span>
      </header>

      {/* Heading */}
      <div className="absolute top-[110px] left-14 right-14 z-10">
        <div className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#16A34A] mb-3.5">
          Right now
        </div>
        <h1 className="font-medium text-[24px] leading-[1.2] tracking-[-0.01em] text-[#1B1B1C]/70 text-balance">
          Rifbid is reviewing invoices on behalf of finance teams worldwide.
        </h1>
      </div>

      {/* Scrolling feed */}
      <div
        className="absolute left-14 right-14 top-[320px] bottom-14 overflow-hidden"
        style={{
          maskImage: "linear-gradient(to bottom, transparent 0, #000 12%, #000 88%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0, #000 12%, #000 88%, transparent 100%)",
        }}
      >
        <div className="flex flex-col gap-2.5 animate-feed-up">
          {[...rows, ...rows].map((row, i) => (
            <div key={i} className="bg-white border border-black/6 rounded-xl px-4 py-3.5 flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#F4FBF6] border border-[rgba(22,163,74,0.18)] grid place-items-center text-xs font-bold text-[#16A34A] flex-shrink-0">
                  {row.initials}
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#1B1B1C] truncate">{row.vendor}</div>
                  <div className="text-[11px] text-black/50 mt-0.5">{row.amount} · {row.time}</div>
                </div>
              </div>
              <StatusBadge status={row.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

type Status = "ok" | "warn" | "bad"

function StatusBadge({ status }: { status: Status }) {
  const config = {
    ok: { label: "Auto-approved", bg: "bg-[#16A34A14]", text: "text-[#16A34A]", dot: "bg-[#16A34A]" },
    warn: { label: "Needs review", bg: "bg-[#F59E0B14]", text: "text-[#F59E0B]", dot: "bg-[#F59E0B]" },
    bad: { label: "Auto-rejected", bg: "bg-[#F5306B14]", text: "text-[#F5306B]", dot: "bg-[#F5306B]" },
  }
  const c = config[status]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${c.bg} ${c.text}`}>
      <span className={`w-[5px] h-[5px] rounded-full ${c.dot}`} />
      {c.label}
    </span>
  )
}

const rows: { initials: string; vendor: string; amount: string; time: string; status: Status }[] = [
  { initials: "AI", vendor: "Acme Industrial", amount: "$42,310.00", time: "0:48", status: "ok" },
  { initials: "NL", vendor: "Northwind Logistics", amount: "$8,940.50", time: "1:02", status: "ok" },
  { initials: "HP", vendor: "Hexa Print Co.", amount: "$1,205.00", time: "0:51", status: "warn" },
  { initials: "BS", vendor: "Brightlane Studio", amount: "$15,000.00", time: "0:39", status: "ok" },
  { initials: "MC", vendor: "Maple & Co.", amount: "$684.20", time: "0:44", status: "ok" },
  { initials: "SC", vendor: "Stellar Cleaning", amount: "$2,140.00", time: "0:36", status: "bad" },
  { initials: "CI", vendor: "Corelite Inc.", amount: "$31,800.00", time: "1:11", status: "ok" },
  { initials: "FS", vendor: "Ferro Supply", amount: "$960.00", time: "0:55", status: "warn" },
  { initials: "HG", vendor: "Halcyon Group", amount: "$77,200.00", time: "1:24", status: "ok" },
  { initials: "SA", vendor: "Sigma Audit", amount: "$4,500.00", time: "0:42", status: "ok" },
]
