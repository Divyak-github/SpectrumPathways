import { useState } from 'react'

type Props = { src: string; alt: string; accent: string; label: string; className?: string; eager?: boolean }

export default function ServiceImage({ src, alt, accent, label, className = '', eager = false }: Props) {
  const [broken, setBroken] = useState(false)
  const failed = broken || !src
  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-end overflow-hidden ${className}`}
        style={{ background: `linear-gradient(135deg, ${accent}22, ${accent}66)` }}
      >
        <span className="m-4 font-display text-lg font-bold" style={{ color: accent }}>{label}</span>
      </div>
    )
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setBroken(true)}
      className={`object-cover ${className}`}
    />
  )
}
