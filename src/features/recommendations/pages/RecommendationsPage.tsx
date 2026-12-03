import { RecommendationsSection } from '@/features/recommendations/components/RecommendationsSection'

export function RecommendationsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.14em] text-gv-violet">
          Sugestões
        </p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-gv-text md:text-4xl">
          Recomendações
        </h1>
        <p className="max-w-2xl text-sm text-gv-muted md:text-base">
          Jogos sugeridos a partir dos gêneros e favoritos da sua biblioteca.
        </p>
      </section>

      <RecommendationsSection />
    </div>
  )
}
