/** Facepile + rating — placeholder avatars until real faces land */
const PLACEHOLDERS = [
  { letter: 'A', bg: 'bg-rose-500' },
  { letter: 'S', bg: 'bg-orange-500' },
  { letter: 'M', bg: 'bg-amber-500' },
  { letter: 'K', bg: 'bg-emerald-500' },
  { letter: 'J', bg: 'bg-sky-500' },
]

export default function SocialProof({ count, label }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex -space-x-2.5">
        {PLACEHOLDERS.map(({ letter, bg }) => (
          <span
            key={letter}
            className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-background text-[10px] font-bold text-white sm:h-9 sm:w-9 sm:text-xs ${bg}`}
            aria-hidden
          >
            {letter}
          </span>
        ))}
      </div>
      <div className="min-w-0 text-sm leading-tight">
        <div className="text-[15px] tracking-tight text-amber-500" aria-hidden>
          ★★★★★
        </div>
        <p className="text-muted-foreground">
          {count ? (
            <>
              <span className="font-semibold text-foreground">{count}</span> {label}
            </>
          ) : (
            label
          )}
        </p>
      </div>
    </div>
  )
}
