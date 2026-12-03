import { AlertTriangle } from 'lucide-react'
import { getErrorMessage } from '../../services/api'
import { btnGhost } from '../../utils/format'
export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-xl border border-danger/30 bg-danger/5 px-6 py-12 text-center">
      <AlertTriangle size={28} className="mb-3 text-danger" />
      <p className="max-w-md text-sm">{getErrorMessage(error)}</p>
      {onRetry && <button className={`${btnGhost} mt-4`} onClick={onRetry}>Tentar novamente</button>}
    </div>
  )
}
