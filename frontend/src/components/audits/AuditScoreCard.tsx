export function scoreColor(v: number) { return v >= 90 ? 'bg-success' : v >= 50 ? 'bg-warning' : 'bg-danger' }
export function AuditScoreCard({ label, score }: { label: string; score?: number }) {
  return (
    <div className="rounded-lg bg-surface2 p-3">
      <div className="flex items-baseline justify-between"><span className="text-xs text-muted">{label}</span><span className="text-lg font-semibold">{score ?? '—'}</span></div>
      <div className="mt-2 h-1.5 rounded-full bg-line"><div className={`h-1.5 rounded-full ${score == null ? '' : scoreColor(score)}`} style={{ width: `${score ?? 0}%` }} /></div>
    </div>
  )
}
