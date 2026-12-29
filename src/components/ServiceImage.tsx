import { useState } from 'react'

type Props = { src: string; alt: string; label: string; className?: string; eager?: boolean }

export default function ServiceImage({ src, alt, label, className = '', eager = false }: Props) {
  const [broken, setBroken] = useState(false)
  const failed = broken || !src
  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-end overflow-hidden border border-sage ${className}`}
        style={{ background: '#FAF8F2' }}
      >
        <span className="m-4 font-display text-lg font-bold text-green">{label}</span>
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
