/** Shared landing band — same page-x + max-width shell as Header / Footer / Hero */
export default function Section({
  id,
  children,
  className = '',
  muted = false,
  narrow = false,
  contained = false,
}) {
  const width = narrow ? 'max-w-3xl' : contained ? 'max-w-5xl' : 'max-w-7xl'

  return (
    <section
      id={id}
      className={`scroll-mt-20 ${muted ? 'bg-secondary' : 'bg-background'} ${className}`}
    >
      <div className={`page-x mx-auto ${width} py-12 sm:py-16 lg:py-24`}>{children}</div>
    </section>
  )
}
