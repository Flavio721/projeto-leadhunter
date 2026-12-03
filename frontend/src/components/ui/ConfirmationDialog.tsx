import { Loader2 } from 'lucide-react'
import { Modal } from './Modal'
import { btnGhost } from '../../utils/format'

interface Props { open: boolean; title: string; message: string; confirmLabel?: string; danger?: boolean; loading?: boolean; onConfirm: () => void; onCancel: () => void }
export function ConfirmationDialog({ open, title, message, confirmLabel = 'Confirmar', danger, loading, onConfirm, onCancel }: Props) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className={btnGhost} onClick={onCancel} disabled={loading}>Cancelar</button>
        <button onClick={onConfirm} disabled={loading}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-60 ${danger ? 'bg-danger hover:bg-red-600' : 'bg-primary hover:bg-primary-hover'}`}>
          {loading && <Loader2 size={14} className="animate-spin" />}{confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
