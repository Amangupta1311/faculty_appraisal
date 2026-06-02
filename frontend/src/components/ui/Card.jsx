import React, { useRef } from 'react'

export default function Card({ children, className = '' }) {
  const ref = useRef(null)

  const handleMove = (e) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    el.style.setProperty('--mouse-x', `${x}px`)
    el.style.setProperty('--mouse-y', `${y}px`)
    el.classList.add('is-hovered')
  }

  const handleLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.removeProperty('--mouse-x')
    el.style.removeProperty('--mouse-y')
    el.classList.remove('is-hovered')
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`glass rounded-2xl p-6 shadow-card-default relative overflow-hidden ${className}`}
    >
      <div className="card-spotlight pointer-events-none absolute inset-0 -z-10" aria-hidden />
      {children}
    </div>
  )
}
