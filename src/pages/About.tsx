import { useEffect, useState } from 'react'
import Seo from '../components/Seo'
import { SITE } from '../config'

const valueSlides = [
  { name: 'Compassion', src: '/assets/values/1-compassion.png' },
  { name: 'Integrity', src: '/assets/values/2-integrity.png' },
  { name: 'Empowerment', src: '/assets/values/3-empowerment.png' },
  { name: 'Collaboration', src: '/assets/values/4-collaboration.png' },
  { name: 'Innovation', src: '/assets/values/5-innovation.png' },
  { name: 'Inclusion', src: '/assets/values/6-inclusion.png' },
  { name: 'Hope', src: '/assets/values/7-hope.png' },
]

type CarouselState = { activeIndex: number; previousIndex: number | null }

function ValuesCarousel() {
  const [carousel, setCarousel] = useState<CarouselState>({ activeIndex: 0, previousIndex: null })
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const { activeIndex, previousIndex } = carousel

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches)
    reducedMotion.addEventListener('change', updatePreference)
    return () => reducedMotion.removeEventListener('change', updatePreference)
  }, [])

  useEffect(() => {
    if (prefersReducedMotion) return
    const interval = window.setInterval(() => {
      setCarousel(({ activeIndex: currentIndex }) => ({
        activeIndex: (currentIndex + 1) % valueSlides.length,
        previousIndex: currentIndex,
      }))
    }, 3000)
    return () => window.clearInterval(interval)
  }, [prefersReducedMotion])

  const activeSlide = valueSlides[activeIndex]

  return (
    <div>
      <div
        role="region"
        aria-label="Our values carousel"
        aria-roledescription="carousel"
        aria-live="off"
      >
        <figure className="mx-auto w-full max-w-xs">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-sage bg-cream">
            {previousIndex !== null && (
              <img
                src={valueSlides[previousIndex].src}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-contain"
              />
            )}
            <img
              key={activeIndex}
              src={activeSlide.src}
              alt={`Illustration representing ${activeSlide.name.toLowerCase()}`}
              className={`absolute inset-0 h-full w-full object-contain ${previousIndex !== null ? 'values-carousel-enter' : ''}`}
              onAnimationEnd={() => setCarousel((current) => ({ ...current, previousIndex: null }))}
            />
          </div>
          <figcaption className="mt-3 text-center text-lg font-semibold text-green">{activeSlide.name}</figcaption>
        </figure>
      </div>
    </div>
  )
}

export default function About() {
  return (
    <article className="mx-auto max-w-3xl">
      <Seo
        title={`About | ${SITE.name}`}
        description="Learn how Spectrum Pathways began and the values that guide our support for families."
        path="/about"
      />
      <section>
        <h1 className="font-display text-2xl font-bold">Our Values</h1>
        <div className="mt-5">
          <ValuesCarousel />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">Started by a parent who needed it too</h2>
        <div className="mt-5 space-y-4 text-lg">
          <p>When my child was diagnosed with autism, I expected a clear plan. What I found was a stack of information, a lot of waiting, and decisions I didn’t feel ready to make.</p>
          <p>I spent the next two years reading, asking questions and meeting practitioners. I learned a great deal, and I kept thinking about the parents starting from the beginning.</p>
          <p>Spectrum Pathways is for them. We help families understand their options, and we bring therapy and parent support together in one place.</p>
          <p>I’m a parent and the founder, not a clinician. My part is making sure families are heard and never left to work it out alone.</p>
          <p className="font-semibold">Yash, Founder</p>
        </div>
      </section>

    </article>
  )
}
