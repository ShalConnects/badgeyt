import Link from 'next/link'
import ButtonGradient from '@/components/ButtonGradient'
import { appConfig } from '@/config/app'
import { marketing } from '@/config/marketing'

/** Shared shell for Privacy / Terms */
export default function LegalPage({ doc }) {
  const toolHref = appConfig.toolUrl
  const toolLabel = marketing.hero.ctaLabel

  return (
    <article className="page-x mx-auto max-w-3xl py-12 sm:py-16 md:py-20">
      <Link
        href={toolHref}
        className="text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        ← {toolLabel}
      </Link>

      <h1 className="mt-8 text-3xl font-extrabold tracking-tight md:text-4xl">{doc.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated {doc.updated}</p>

      <div className="mt-12 space-y-10">
        {doc.sections.map(({ heading, body, email }) => (
          <section key={heading}>
            <h2 className="text-lg font-bold tracking-tight">{heading}</h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {body}
              {email ? (
                <>
                  {' '}
                  <a
                    href={`mailto:${email}`}
                    className="font-medium text-foreground underline-offset-2 hover:underline"
                  >
                    {email}
                  </a>
                </>
              ) : null}
            </p>
          </section>
        ))}
      </div>

      <div className="mt-14 border-t border-border pt-10">
        <ButtonGradient href={toolHref}>{toolLabel}</ButtonGradient>
      </div>
    </article>
  )
}
