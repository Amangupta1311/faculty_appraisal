import React from 'react'

export default function Button({ children, className = '', variant = 'primary', ...props }) {
  const base = 'inline-flex items-center justify-center font-semibold select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-transform'
  const variants = {
    primary: 'btn-primary text-white px-4 py-2 rounded-lg',
    secondary: 'btn-secondary text-white px-4 py-2 rounded-lg',
    ghost: 'btn-ghost px-3 py-1.5 rounded-lg'
  }

  return (
    <button className={`${base} ${variants[variant] || variants.primary} ${className}`} {...props}>
      {children}
    </button>
  )
}
