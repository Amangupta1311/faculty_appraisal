import React from 'react'

export default function AnimatedBackground() {
  return (
    <div className="ambient-root" aria-hidden>
      <div className="ambient-noise" />
      <div className="ambient-blob blob-primary" />
      <div className="ambient-blob blob-left" />
      <div className="ambient-blob blob-right" />
      <div className="ambient-blob blob-bottom" />
    </div>
  )
}
