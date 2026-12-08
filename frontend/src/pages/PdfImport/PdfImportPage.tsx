import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, FileText, FileUp, Loader2 } from 'lucide-react'
import { useFolders, useImportPdf } from '../../hooks/queries'
import { getErrorMessage } from '../../services/api'
import { PageHeader } from '../../components/ui/PageHeader'
import { btnPrimary, card, inputCls } from '../../utils/format'

export default function PdfImportPage() {
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const importer = useImportPdf()
  const folders = useFolders()
  const [folderId, setFolderId] = useState('')

  const selectFile = (selected?: File) => {
    if (!selected) return
    setFile(selected)
    importer.reset()
  }

  return (
    <>
      <PageHeader title="Importar empresas de PDF" description="Envie uma tabela exportada do Google Maps ou um relatório de estabelecimentos." />
      <section className={`${card} max-w-3xl`}>
        <h2 className="text-base font-semibold">Arquivo PDF</h2>
        <p className="mt-1 text-sm text-muted">A extração reconhece colunas de nome, categoria, endereço, telefone, site e nota. As notas do Google são guardadas como observações; as notas de desempenho do site são obtidas somente quando você realiza os testes.</p>
        <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(event) => selectFile(event.target.files?.[0])} />
        <label className="mt-4 block max-w-md text-sm font-medium">Pasta de destino (opcional)
          <select aria-label="Pasta de destino" value={folderId} onChange={(event) => setFolderId(event.target.value)} className={`${inputCls} mt-1`}>
            <option value="">Sem pasta</option>{(folders.data ?? []).map((folder) => <option key={folder.id} value={folder.id}>{folder.name}</option>)}
          </select>
        </label>
        {folders.isError && <p role="alert" className="mt-2 text-sm text-danger">Não foi possível carregar as pastas. Atualize a página e tente novamente.</p>}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" className={btnPrimary} onClick={() => inputRef.current?.click()}><FileUp size={16} />Selecionar PDF</button>
          {file && <span className="inline-flex items-center gap-2 text-sm"><FileText size={16} />{file.name}</span>}
          {file && <button type="button" className={btnPrimary} disabled={importer.isPending || folders.isLoading || folders.isError} onClick={() => importer.mutate({ file, folderId: folderId || undefined })}>
            {importer.isPending ? <Loader2 size={16} className="animate-spin" /> : <FileUp size={16} />}
            {importer.isPending ? 'Lendo e importando...' : 'Importar empresas'}
          </button>}
        </div>
        <p className="mt-4 text-xs text-muted">Limite: 10 MB e 50 páginas. O PDF precisa ter texto selecionável; arquivos digitalizados como imagem precisam de OCR.</p>
        {import.meta.env.VITE_USE_DEMO === 'true' && <p role="note" className="mt-3 text-sm text-warning">Para importar arquivos, mude VITE_USE_DEMO para false no frontend e use o backend conectado ao banco de dados.</p>}
        {importer.isError && <p role="alert" className="mt-4 rounded-lg border border-danger/40 bg-danger/10 p-3 text-sm text-danger">{getErrorMessage(importer.error)}</p>}
        {importer.isSuccess && <div role="status" className="mt-4 rounded-lg border border-success/40 bg-success/10 p-4 text-sm text-success">
          <p className="flex items-center gap-2 font-medium"><CheckCircle2 size={16} />PDF processado. {importer.data.imported} empresa(s) adicionada(s){folderId ? ` à pasta “${folders.data?.find((folder) => folder.id === folderId)?.name ?? 'selecionada'}”` : ' ao dashboard'}.</p>
          {importer.data.detected > importer.data.imported && <p className="mt-1">{importer.data.detected - importer.data.imported} registro(s) já existiam e foram ignorados.</p>}
          <button type="button" className="mt-3 underline" onClick={() => navigate('/companies')}>Ver empresas</button>
        </div>}
      </section>
    </>
  )
}
