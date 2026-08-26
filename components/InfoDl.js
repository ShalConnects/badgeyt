/** Shared definition list for dashboard account/billing rows. */
export default function InfoDl({ rows }) {
  return (
    <dl className="mt-4 space-y-3 text-sm">
      {rows.map(({ label, value, emphasize }) => (
        <div key={label} className="flex flex-wrap items-baseline justify-between gap-2">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className={`font-medium text-right${emphasize ? ' text-primary' : ''}`}>
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
