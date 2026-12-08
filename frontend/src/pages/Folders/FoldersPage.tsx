import { useState } from 'react'
import { FolderPlus, Pencil, Trash2 } from 'lucide-react'
import { useDeleteFolder, useFolders, useSaveFolder } from '../../hooks/queries'
import { PageHeader } from '../../components/ui/PageHeader'
import { Modal } from '../../components/ui/Modal'
import { EmptyState } from '../../components/ui/EmptyState'
import { getErrorMessage } from '../../services/api'
import { btnGhost, btnPrimary, card, inputCls } from '../../utils/format'
import type { CompanyFolder } from '../../types/domain'

export default function FoldersPage() {
  const folders = useFolders(), save = useSaveFolder(), remove = useDeleteFolder()
  const [editing, setEditing] = useState<CompanyFolder | null | undefined>(undefined)
  const [name, setName] = useState(''), [description, setDescription] = useState('')
  const open = (folder?: CompanyFolder) => { setEditing(folder ?? null); setName(folder?.name ?? ''); setDescription(folder?.description ?? '') }
  const close = () => { setEditing(undefined); save.reset() }
  const submit = (e: React.FormEvent) => { e.preventDefault(); save.mutate({ ...(editing ? { id: editing.id } : {}), name, description }, { onSuccess: close }) }
  return <>
    <PageHeader title="Pastas" description="Organize empresas por nicho ou grupo." actions={<button className={btnPrimary} onClick={() => open()}><FolderPlus size={15} />Nova pasta</button>} />
    {folders.isError && <p role="alert" className="mb-4 text-sm text-danger">{getErrorMessage(folders.error)}</p>}
    {folders.data?.length === 0 && <EmptyState title="Nenhuma pasta criada" description="Crie uma pasta para separar empresas por nicho." />}
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{folders.data?.map((f) => <section key={f.id} className={card}>
      <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{f.name}</h2><p className="mt-1 min-h-5 text-sm text-muted">{f.description || 'Sem descrição'}</p></div><span className="rounded-full bg-surface2 px-2 py-1 text-xs text-muted">{f.companyCount ?? 0} empresas</span></div>
      <div className="mt-4 flex gap-2"><button className={btnGhost} onClick={() => open(f)}><Pencil size={14} />Editar</button><button className="inline-flex items-center gap-2 rounded-lg border border-danger/40 px-3 py-2 text-sm text-danger" disabled={remove.isPending} onClick={() => { if (window.confirm(`Excluir a pasta “${f.name}”? As empresas continuarão cadastradas sem pasta.`)) remove.mutate(f.id) }}><Trash2 size={14} />Excluir</button></div>
    </section>)}</div>
    <Modal open={editing !== undefined} title={editing ? 'Editar pasta' : 'Nova pasta'} onClose={close}>
      <form className="space-y-4" onSubmit={submit}>
        <label className="block text-sm font-medium">Nome<input required maxLength={80} className={`${inputCls} mt-1`} value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="block text-sm font-medium">Descrição opcional<textarea maxLength={300} rows={3} className={`${inputCls} mt-1`} value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        {save.isError && <p role="alert" className="text-sm text-danger">{getErrorMessage(save.error)}</p>}
        <button className={btnPrimary} disabled={save.isPending}>{save.isPending ? 'Salvando…' : 'Salvar pasta'}</button>
      </form>
    </Modal>
  </>
}
