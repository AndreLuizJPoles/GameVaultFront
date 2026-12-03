export function RawgAttribution({ className = '' }: { className?: string }) {
  return (
    <p className={`text-center text-[11px] text-gv-muted/80 ${className}`}>
      Dados de jogos fornecidos por{' '}
      <a
        href="https://rawg.io/apidocs"
        target="_blank"
        rel="noreferrer"
        className="text-gv-accent hover:underline"
      >
        RAWG
      </a>
    </p>
  )
}
