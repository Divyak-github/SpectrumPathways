import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Seo from '../components/Seo'
import ServiceImage from '../components/ServiceImage'
import { SITE } from '../config'
import { useContent } from '../lib/content'

export default function Home() {
  const { site, home, services, layout } = useContent()
  const L = layout.home
  const serviceCards = [
    {
      slug: 'occupational-therapy',
      title: 'Occupational therapy',
      description: 'Everyday skills like handwriting, dressing and play.',
      image: '/images/occupational-therapy.svg',
      alt: 'A pencil, a ring tower and a pair of scissors',
    },
    {
      slug: 'sensory-gym',
      title: 'Sensory gym',
      description: 'Swinging, climbing, balance and calming play.',
      image: '/images/sensory-gym-hammock.svg',
      alt: 'A hammock, swing, climbing wall and obstacle course',
    },
    {
      slug: 'speech-pathology',
      title: 'Speech pathology',
      description: 'Understanding others and sharing what they need.',
      image: '/images/speech-pathology.svg',
      alt: 'A speaking mouth above three picture cards',
    },
    {
      slug: 'functional-nutrition',
      title: 'Functional nutrition',
      description: 'Practical ideas for family meals and new foods.',
      image: '/images/functional-nutrition.svg',
      alt: 'A bowl of vegetables, fruit and avocado',
    },
  ]

  const howItWorks = [
    { title: 'Talk with us', text: 'Tell us what your child needs and choose a time for a first conversation.' },
    { title: 'Plan the support', text: 'We identify clear goals and agree on the right therapy or family guidance.' },
    { title: 'Build progress together', text: 'Practise skills, review progress and adjust support as your child grows.' },
  ]

  const commonQuestions = [
    { question: 'Do I need a referral?', answer: 'No referral is required to contact us. We can help you understand your options and next steps.' },
    { question: 'Can support be adapted for my child?', answer: 'Yes. Sessions are shaped around your child’s needs, strengths, comfort and goals.' },
    { question: 'Do you support NDIS families?', answer: 'Yes. We can discuss your plan and help you understand how the available support may fit.' },
  ]

  const childNeeds = [
    { label: 'Talking and being understood', href: '/speech-pathology' },
    { label: 'Understanding instructions', href: '/speech-pathology' },
    { label: 'Fussy eating and mealtimes', href: '/occupational-therapy' },
    { label: 'Dressing and handwriting', href: '/occupational-therapy' },
    { label: 'Movement, balance and sensory play', href: '/sensory-gym' },
    { label: 'Big feelings and regulation', href: '/occupational-therapy' },
  ]

  const heroImage = (
    <img
      src={home.heroImage}
      alt={home.heroAlt}
      className="home-hero-image h-full max-h-[430px] w-full object-contain object-bottom"
      width="840"
      height="762"
    />
  )

  const sections: Record<string, JSX.Element> = {
    hero: (
      <section key="hero" className="home-hero w-full bg-[#E1ECDC]">
        <div className={`mx-auto grid min-h-[400px] max-w-[1140px] items-center gap-8 px-6 pt-10 md:grid-cols-2 md:pt-0 ${L.heroImage === 'none' ? 'md:grid-cols-1' : ''}`}>
          {L.heroImage === 'left' && <div className="home-hero-art">{heroImage}</div>}
          <div className="py-5 md:py-12">
            <h1 className="font-display font-bold text-[#006553]">{home.headline}</h1>
            <p className="mt-4 max-w-lg leading-[1.6] text-[#006553]">{home.subline}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/callback" className="inline-flex min-h-12 items-center rounded-full bg-[#006553] px-6 font-semibold text-[#FAF8F2] transition hover:bg-[#005447]">
                Book a consultation
              </Link>
              <a href="#services" className="inline-flex min-h-12 items-center rounded-full border-2 border-[#006553] px-6 font-semibold text-[#006553] transition hover:bg-[#006553] hover:text-[#FAF8F2]">
                See our services
              </a>
            </div>
          </div>
          {L.heroImage === 'right' && <div className="home-hero-art self-end">{heroImage}</div>}
        </div>
      </section>
    ),
    about: (
      <section key="about" className="home-content grid items-center gap-8 md:grid-cols-2">
        <div>
          <h2 className="font-display font-bold">{home.aboutHeading}</h2>
          {home.aboutBody.split(/\n\s*\n/).map((p, i) => <p key={i} className="mt-4 max-w-xl">{p}</p>)}
        </div>
        {home.aboutImage && (
          <ServiceImage src={home.aboutImage} alt={home.aboutAlt} label={home.aboutHeading} className="aspect-[4/3] w-full rounded-[20px]" />
        )}
      </section>
    ),
    childNeeds: (
      <section key="childNeeds" className="home-content">
        <h2 className="font-display font-bold">What does your child need help with?</h2>
        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {childNeeds.map(({ label, href }) => (
            <li key={label}>
              <Link to={href} className="flex min-h-[76px] items-center justify-between gap-4 rounded-[20px] bg-[#E1ECDC] px-5 py-4 font-semibold text-[#006553] transition hover:bg-[#d7e7d2]">
                <span>{label}</span>
                <ArrowRight className="flex-none text-[#F49401]" size={24} strokeWidth={3} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ),
    services: (
      <section key="services" id="services" className="home-content scroll-mt-24">
        <h2 className="font-display font-bold">Services</h2>
        <ul className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {serviceCards.map((card) => {
            const service = services.find((item) => item.slug === card.slug)
            const content = (
              <>
                <ServiceImage
                  src={card.image}
                  alt={card.alt}
                  label={card.title}
                  className="aspect-[4/3] w-full bg-[#7BBC86] md:aspect-auto md:w-1/2"
                  fit="cover"
                />
                <div className="flex flex-1 flex-col justify-center p-5">
                  <h3 className="font-display font-semibold">{service?.nav ?? card.title}</h3>
                  <p className="mt-2">{card.description}</p>
                </div>
              </>
            )
            const cardClass = 'flex h-full min-h-[200px] flex-col overflow-hidden rounded-[20px] bg-[#E1ECDC] md:flex-row'
            return (
              <li key={card.slug}>
                {service
                  ? <Link to={`/${service.slug}`} className={`group ${cardClass} transition hover:bg-[#d7e7d2]`}>{content}</Link>
                  : <article className={cardClass}>{content}</article>}
              </li>
            )
          })}
        </ul>
      </section>
    ),
    howItWorks: (
      <section key="howItWorks" className="home-content rounded-[20px] bg-[#006553] px-6 py-8 text-[#FAF8F2] md:px-8 md:py-10">
        <h2 className="font-display font-bold text-[#FAF8F2]">How it works</h2>
        <ol className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {howItWorks.map((step, index) => (
            <li key={step.title}>
              <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#F49401] font-display text-xl font-bold text-[#006553]">
                {index + 1}
              </span>
              <h3 className="mt-4 font-display font-semibold text-[#FAF8F2]">{step.title}</h3>
              <p className="mt-2 text-[#FAF8F2]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    ),
    commonQuestions: (
      <section key="commonQuestions" className="home-faq rounded-[20px] bg-[#E1ECDC] p-6 md:p-8">
        <h2 className="font-display font-bold">Common questions</h2>
        <div className="mt-4 divide-y divide-[#7BBC86] border-y border-[#7BBC86]">
          {commonQuestions.map((faq, index) => (
            <details key={faq.question} className="py-4" open={index === 0}>
              <summary className="cursor-pointer font-semibold">{faq.question}</summary>
              <p className="mt-3 leading-[1.6]">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>
    ),
    closingCta: (
      <section key="closingCta" className="rounded-[20px] bg-[#F49401] p-6 md:flex md:flex-col md:justify-between md:p-8">
        <h2 className="font-display text-[#006553]">Ready to take the next step?</h2>
        <Link to="/callback" className="mt-6 inline-flex min-h-12 items-center justify-center self-start rounded-full bg-[#006553] px-6 font-semibold text-[#FAF8F2] transition hover:bg-[#005447]">
          Book a consultation
        </Link>
      </section>
    ),
  }

  const visibleOrder = L.order.filter((id) => !L.hidden.includes(id))
  const renderedSections: JSX.Element[] = []
  let questionsRendered = false
  for (const id of visibleOrder) {
    if (id === 'commonQuestions' || id === 'closingCta') {
      if (questionsRendered) continue
      questionsRendered = true
      const hasQuestions = visibleOrder.includes('commonQuestions')
      const hasCta = visibleOrder.includes('closingCta')
      const questionsFirst = visibleOrder.indexOf('commonQuestions') < visibleOrder.indexOf('closingCta')
      const pair = [
        ...(hasQuestions && questionsFirst ? [sections.commonQuestions] : []),
        ...(hasCta && !questionsFirst ? [sections.closingCta] : []),
        ...(hasQuestions && !questionsFirst ? [sections.commonQuestions] : []),
        ...(hasCta && questionsFirst ? [sections.closingCta] : []),
      ]
      renderedSections.push(
        <div key="questionsAndCta" className={`home-content grid gap-4 ${hasQuestions && hasCta ? 'lg:grid-cols-[3fr_2fr]' : ''}`}>
          {pair}
        </div>,
      )
      continue
    }
    if (sections[id]) renderedSections.push(sections[id])
  }

  return (
    <>
      <Seo title={`${SITE.name} | Child therapy in ${site.city}`} description={site.description} path="/" />
      <div className="home-page space-y-10 overflow-x-clip pb-12 md:space-y-12">
        {renderedSections}
      </div>
    </>
  )
}
