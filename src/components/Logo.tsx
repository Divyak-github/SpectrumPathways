import { SITE } from '../config'
import { useContent } from '../lib/content'

export const SPECTRUM = ['#006553', '#00937E', '#7BBC86', '#F49401']
const HEIGHT = { small: 'h-8', medium: 'h-10', large: 'h-14' } as const

export default function Logo({ light = false, size }: { light?: boolean; size?: keyof typeof HEIGHT }) {
  const { brand } = useContent()
  // On the dark footer use the light version if one was uploaded; otherwise sit the normal logo on a white badge
  const src = light ? brand.logoLight || brand.logo || '/assets/logo.svg' : brand.logo || '/assets/logo.svg'
  const badge = light && !brand.logoLight
  const nameClass = `font-display text-xl font-bold leading-tight ${light ? 'text-cream' : ''}`
  const tagClass = `block max-w-[16rem] truncate text-[11px] font-medium leading-tight ${light ? 'text-cream' : 'text-green'} sm:text-xs`

  const text = (showName: boolean) =>
    (showName || brand.tagline) ? (
      <span className="flex min-w-0 flex-col">
        {showName && <span className={nameClass}>{SITE.name}</span>}
        {brand.tagline && <span className={tagClass}>{brand.tagline}</span>}
      </span>
    ) : null

  return (
    <span className="flex items-center gap-3">
      <span className={badge ? 'rounded-lg bg-cream px-2 py-1' : ''}>
        <img src={src} alt="Spectrum Pathways" className={`${HEIGHT[size ?? brand.logoSize]} w-auto max-w-[14rem] object-contain`} />
      </span>
      {text(brand.showName)}
    </span>
  )
}
