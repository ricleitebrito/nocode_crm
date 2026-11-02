import {
  BarChart3,
  CalendarDays,
  KanbanSquare,
  ShieldCheck,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react"

import { landingSections } from "@/components/marketing/sections"

type Feature = { icon: LucideIcon; title: string; description: string }

const features: Feature[] = [
  {
    icon: Users,
    title: "Leads e contatos",
    description:
      "Cadastre nome, empresa, cargo e status. Encontre qualquer contato com busca e filtros por status, responsável e data.",
  },
  {
    icon: KanbanSquare,
    title: "Pipeline Kanban",
    description:
      "Arraste negócios entre as etapas, do primeiro contato ao fechamento, e veja o valor total de cada coluna.",
  },
  {
    icon: CalendarDays,
    title: "Atividades",
    description:
      "Registre ligações, e-mails, reuniões e notas. A timeline do lead mostra todo o histórico em ordem.",
  },
  {
    icon: BarChart3,
    title: "Dashboard",
    description:
      "Acompanhe leads, negócios abertos, valor do pipeline e taxa de conversão, com o funil de vendas e seus prazos próximos.",
  },
  {
    icon: UsersRound,
    title: "Times e workspaces",
    description:
      "Convide o time por e-mail, defina quem é admin ou membro e use um workspace para cada empresa ou cliente.",
  },
  {
    icon: ShieldCheck,
    title: "Dados separados por workspace",
    description:
      "Cada workspace vê apenas os próprios dados. Ideal para consultores que atendem vários clientes.",
  },
]

export function Features() {
  return (
    <section
      id={landingSections.features}
      aria-labelledby="features-title"
      className="scroll-mt-16 border-b"
    >
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <h2 id="features-title" className="text-3xl font-bold tracking-tight">
            Tudo o que seu time precisa para vender
          </h2>
          <p className="text-base text-muted-foreground">
            Só o essencial, sem a complexidade dos CRMs gigantes. Seu time aprende a usar em
            minutos.
          </p>
        </div>

        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <li key={title} className="rounded-lg border bg-card p-6 shadow-sm">
              <span className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary dark:bg-primary/20 dark:text-indigo-300">
                <Icon className="size-5" aria-hidden />
              </span>
              <h3 className="mt-4 text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
