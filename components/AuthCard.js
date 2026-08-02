export default function AuthCard({ title, children, footer }) {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-background">
      <div className="w-full max-w-sm border rounded-lg p-8 space-y-6 bg-card text-card-foreground">
        {title ? <h1 className="text-2xl font-bold text-center">{title}</h1> : null}
        {children}
        {footer}
      </div>
    </main>
  )
}
