import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { contactSchema, type ContactFormValues } from '../../schemas/forms'
import { FormField } from '../ui/FormField'
import { btnPrimary, channelLabels, inputCls } from '../../utils/format'
import type { Channel } from '../../types/domain'

export function ContactForm({ loading, error, onSubmit }: { loading: boolean; error?: string; onSubmit: (v: ContactFormValues) => void }) {
  const { register, handleSubmit, formState: { errors } } = useForm<ContactFormValues>({ resolver: zodResolver(contactSchema), defaultValues: { channel: 'phone' } })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <p className="text-xs text-muted">Registro manual de uma interação. O sistema não envia mensagens automaticamente.</p>
      <FormField label="Canal" htmlFor="channel">
        <select id="channel" className={inputCls} {...register('channel')}>{(Object.keys(channelLabels) as Channel[]).map((k) => <option key={k} value={k}>{channelLabels[k]}</option>)}</select>
      </FormField>
      <FormField label="Resumo da interação" htmlFor="summary" error={errors.summary?.message}><textarea id="summary" rows={3} className={inputCls} {...register('summary')} /></FormField>
      <FormField label="Próxima atividade (opcional)" htmlFor="nextActivity"><input id="nextActivity" type="date" className={inputCls} {...register('nextActivity')} /></FormField>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button type="submit" className={btnPrimary} disabled={loading}>{loading && <Loader2 size={14} className="animate-spin" />}Registrar contato</button>
    </form>
  )
}
