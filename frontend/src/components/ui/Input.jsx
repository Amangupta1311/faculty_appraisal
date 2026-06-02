import React from 'react'

export default function Input({ label, id, error, ...props }) {
  return (
    <div>
      {label && <label htmlFor={id} className="block text-sm text-[var(--fg-muted)] mb-2">{label}</label>}
      <input id={id} className={`input-dark ${error ? 'border-red-400 ring-1 ring-red-400/30' : ''}`} aria-invalid={error ? 'true' : 'false'} {...props} />
      {error && <p role="alert" className="text-sm text-red-300 mt-2">{error}</p>}
    </div>
  )
}
