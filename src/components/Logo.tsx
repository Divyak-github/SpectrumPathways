import { SITE } from '../config'
import { useContent } from '../lib/content'

export const SPECTRUM = ['#0e7490', '#0d9488', '#65a30d', '#f59e0b', '#e11d48']
const HEIGHT = { small: 'h-8', medium: 'h-10', large: 'h-14' } as const

export default function Logo({ light = false }: { light?: boolean }) {
  const { brand } = useContent()
  // On the dark footer use the light version if one was uploaded; otherwise sit the normal logo on a white badge
  const src = light ? brand.logoLight || brand.logo : brand.logo
  const badge = light && !brand.logoLight && !!brand.logo
  const text = `font-display text-xl font-bold ${light ? 'text-white' : ''}`

  if (src) {
    return (
      <span className="flex items-center gap-3">
        <span className={badge ? 'rounded-lg bg-white px-2 py-1' : ''}>
          <img src={src} alt={brand.showName ? '' : SITE.name} className={`${HEIGHT[brand.logoSize]} w-auto max-w-[14rem] object-contain`} />
        </span>
        {brand.showName && <span className={text}>{SITE.name}</span>}
      </span>
    )
  }
  return (
    <span className={`flex items-center gap-2 ${text}`}>
      <span aria-hidden className="flex h-5 items-end gap-0.5">
        {SPECTRUM.map((c, i) => (
          <span key={c} style={{ background: c, height: `${40 + i * 15}%` }} className="w-1 rounded-sm" />
        ))}
      </span>
      {SITE.name}
    </span>
  )
}
