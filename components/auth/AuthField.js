import { inputClass, labelClass } from './styles'

export default function AuthField({ label, id, className = '', hideLabel = false, ...props }) {
  const fieldId = id || label.toLowerCase().replace(/\s+/g, '-')
  return (
    <label htmlFor={fieldId} className="block space-y-1.5">
      <span className={hideLabel ? 'sr-only' : labelClass}>{label}</span>
      <input id={fieldId} className={`${inputClass} ${className}`.trim()} {...props} />
    </label>
  )
}
