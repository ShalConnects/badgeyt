import ThumbnailWizard from '@/components/thumbnails/ThumbnailWizard'
import { marketing } from '@/config/marketing'

const { tool } = marketing

export const metadata = {
  title: 'Milestone badges',
}

export default function ToolPage() {
  return (
    <div className="page-x mx-auto max-w-5xl space-y-8 py-10 sm:space-y-10 sm:py-12 md:py-16">
      <header className="border-b border-border pb-6 sm:pb-8">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl md:text-4xl">{tool.title}</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-base">{tool.subtitle}</p>
      </header>
      <ThumbnailWizard />
    </div>
  )
}
