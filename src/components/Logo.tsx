import { SITE } from '../config'

export const SPECTRUM = ['#0e7490', '#0d9488', '#65a30d', '#f59e0b', '#e11d48']

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={`flex items-center gap-2 font-display text-2xl font-bold ${light ? 'text-white' : ''}`}>
      <span aria-hidden className="flex h-5 items-end gap-0.5">
        {SPECTRUM.map((c, i) => (
          <span key={c} style={{ background: c, height: `${40 + i * 15}%` }} className="w-1 rounded-sm" />
        ))}
      </span>
      {SITE.name}
    </span>
  )
}
