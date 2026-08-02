export default function AuthDivider({ label = 'or continue with email' }) {
  return (
    <div className="relative flex items-center gap-3">
      <div className="h-px flex-1 bg-border" aria-hidden />
      <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
      <div className="h-px flex-1 bg-border" aria-hidden />
    </div>
  )
}
