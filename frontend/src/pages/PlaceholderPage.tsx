import { EmptyState } from '../components/ui/EmptyState'

export function PlaceholderPage({ title }: { title: string }) {
  return <EmptyState title={title} description="Esta página será implementada em uma próxima etapa." />
}
