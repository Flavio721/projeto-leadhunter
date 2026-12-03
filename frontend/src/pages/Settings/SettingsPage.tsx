import { PageHeader } from '../../components/ui/PageHeader'
import { Field, Section } from '../../components/ui/Section'
import { EmptyState } from '../../components/ui/EmptyState'
import { useAuth } from '../../contexts/AuthContext'
import { isDemo } from '../../utils/demo'

export default function SettingsPage() {
  const { user } = useAuth()
  return (
    <>
      <PageHeader title="Configurações" description="Conta, privacidade e integrações." />
      <div className="grid gap-4 xl:grid-cols-2">
        <Section title="Informações da conta"><dl className="grid grid-cols-2 gap-4"><Field label="Nome">{user?.name}</Field><Field label="E-mail">{user?.email}</Field></dl></Section>
        <Section title="Configurações gerais"><dl className="grid grid-cols-2 gap-4"><Field label="Idioma">Português (Brasil)</Field><Field label="Modo de dados">{isDemo ? 'Demonstração' : 'API real'}</Field></dl></Section>
        <Section title="Preferências visuais"><p className="text-sm text-muted">Tema escuro (padrão). Outras opções serão adicionadas futuramente.</p></Section>
        <Section title="Privacidade e política de retenção"><p className="text-sm text-muted">Os dados de empresas são mantidos apenas para fins de prospecção. O frontend guarda somente o token de sessão, em sessionStorage. A política de retenção será configurada no backend.</p></Section>
        <Section title="Lista de supressão comercial"><EmptyState title="Indisponível" description="Depende de endpoint ainda não definido (ver DOCS.md). Empresas na lista não devem ser contatadas." /></Section>
        <Section title="Integrações"><p className="text-sm text-muted">A API empresarial externa e as auditorias são acessadas exclusivamente pelo backend. Nenhuma chave ou credencial é exposta no frontend.</p></Section>
      </div>
    </>
  )
}
