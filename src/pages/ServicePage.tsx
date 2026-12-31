import { Link, useParams } from 'react-router-dom'
import { Check, MessageCircle } from 'lucide-react'
import Seo from '../components/Seo'
import ServiceImage from '../components/ServiceImage'
import EnquiryForm from '../components/EnquiryForm'
import NotFound from './NotFound'
import { SERVICE_PLACES, SERVICE_PLACES_TITLE, useContent, useWaLink } from '../lib/content'

const noEnquiryOrRelatedServices = ['occupational-therapy', 'sensory-gym', 'face-massage', 'speech-pathology']
const noEnquiryServices = noEnquiryOrRelatedServices
const heroConsultationServices = ['occupational-therapy', 'sensory-gym', 'face-massage', 'speech-pathology']
const occupationalTherapyConcerns = [
  { image: '/images/busy-mornings.svg', label: 'Busy mornings' },
  { image: '/images/fussy-eating.svg', label: 'Fussy eating' },
  { image: '/images/handwriting.svg', label: 'Handwriting' },
  { image: '/images/itchy-clothes.svg', label: 'Itchy clothes' },
  { image: '/images/big-feelings.svg', label: 'Big feelings' },
  { image: '/images/joining-in.svg', label: 'Joining in at school' },
]

export default function ServicePage() {
  const { slug } = useParams()
  const { services, layout } = useContent()
  const wa = useWaLink()
  const service = services.find((item) => item.slug === slug)
  if (!service) return <NotFound />

  const sectionsLayout = layout.servicePage
  const otherServices = services.filter((item) => item.slug !== service.slug)
  const help = service.help.length ? service.help : service.points
  const benefits = service.benefits.filter((card) => card.title && card.text)
  const steps = service.steps.filter((card) => card.title && card.text)
  const faqs = service.faqs.filter((faq) => faq.question && faq.answer)
  const isOccupationalTherapy = service.slug === 'occupational-therapy'

  const sections: Record<string, JSX.Element | null> = {
    points: (
      <div className={isOccupationalTherapy ? 'space-y-[52px]' : 'space-y-10'}>
        {service.trust.length > 0 && (
          <ul className="flex flex-wrap justify-center gap-3 border-y border-sage py-5">
            {service.trust.map((item) => (
              <li key={item} className="rounded-full border border-sage bg-cream px-4 py-2 text-sm font-semibold">{item}</li>
            ))}
          </ul>
        )}

        {isOccupationalTherapy ? (
          <section className="bg-cream">
            <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-display font-bold leading-tight">{service.helpTitle || 'We come to your child, and go at their pace.'}</h2>
                <p className="mt-3 !text-base !leading-[1.6]">{service.helpIntro || 'Does any of this sound familiar? Share your top concerns and we’ll start there.'}</p>
              </div>
              <Link to="/callback" className="inline-flex min-h-12 flex-none items-center justify-center rounded-full bg-green px-6 font-semibold text-cream">
                Share your concerns
              </Link>
            </div>
            <ul className="mt-7 grid grid-cols-3 gap-x-3 gap-y-6 md:grid-cols-6 md:gap-4">
              {occupationalTherapyConcerns.map((concern) => (
                <li key={concern.label} className="text-center">
                  <img src={concern.image} alt="" className="mx-auto aspect-square w-full max-w-[136px] object-contain" />
                  <span className="mt-2 block font-display text-[15px] font-semibold leading-snug text-[#006553] md:text-[17px]">
                    {concern.label}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : (help.length > 0 || service.helpTitle || service.helpIntro) && (
          <section className="grid items-start gap-6 rounded-2xl border border-sage bg-cream p-6 md:grid-cols-2 md:gap-10">
            <div>
              <h2 className="font-display text-xl font-bold leading-tight md:text-2xl">{service.helpTitle || `What ${service.nav} can help with`}</h2>
              {service.helpIntro && <p className="mt-3">{service.helpIntro}</p>}
              {!heroConsultationServices.includes(service.slug) && !noEnquiryServices.includes(service.slug) && (
                <a href="#enquiry" className="mt-2 inline-flex rounded-full bg-green px-5 py-2.5 font-semibold text-cream">
                  Get in touch
                </a>
              )}
            </div>
            {help.length > 0 && (
              <ul className="grid gap-3">
                {help.map((point) => (
                  <li key={point} className="flex items-start gap-3 rounded-xl border border-sage p-4">
                    <span className="mt-0.5 rounded-full bg-green p-1 text-cream"><Check className="!text-white" size={14} /></span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section>
          <h2 className="font-display text-xl font-bold leading-tight md:text-2xl">{SERVICE_PLACES_TITLE}</h2>
          <div className="mt-4 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICE_PLACES.map((place) => (
              <article key={place.title} className="overflow-hidden rounded-2xl border border-sage bg-cream">
                {place.image && <img src={place.image} alt="" className="aspect-[4/3] w-full object-contain" loading="lazy" />}
                <div className="p-4">
                  <h3 className="font-display text-lg font-bold">{place.title}</h3>
                  <p className="mt-2">{place.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {benefits.length > 0 && (
          <section>
            <h2 className="font-display text-xl font-bold leading-tight md:text-2xl">{service.benefitsTitle || 'What you can expect'}</h2>
            <div className="mt-4 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {benefits.map((benefit) => (
                <article key={benefit.title} className="rounded-2xl border border-sage bg-cream p-4">
                  <h3 className="font-display text-lg font-bold">{benefit.title}</h3>
                  <p className="mt-2">{benefit.text}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {steps.length > 0 && (
          <section className="rounded-2xl bg-green p-6 text-cream">
            <h2 className="font-display text-xl font-bold leading-tight md:text-2xl">{service.stepsTitle || 'How to get started'}</h2>
            <ol className="mt-4 grid gap-4 md:grid-cols-3">
              {steps.map((step, index) => (
                <li key={step.title} className="flex gap-3">
                  <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-cream font-bold text-green">{index + 1}</span>
                  <div>
                    <h3 className="font-display font-bold">{step.title}</h3>
                    <p className="mt-1">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {faqs.length > 0 && (
          <section>
            <h2 className="font-display text-xl font-bold leading-tight md:text-2xl">{service.faqsTitle || 'Questions parents ask'}</h2>
            <div className="mt-3 divide-y divide-sage border-y border-sage">
              {faqs.map((faq) => (
                <details key={faq.question} className="py-4">
                  <summary className="cursor-pointer font-semibold">{faq.question}</summary>
                  <p className="mt-3">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>
    ),
    enquiry: noEnquiryServices.includes(service.slug) ? null : (
      <section id="enquiry" className="rounded-2xl bg-green p-6 text-cream">
        <h2 className="font-display text-xl font-bold leading-tight md:text-2xl">Book an enquiry</h2>
        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <EnquiryForm source={service.slug} />
          <div>
            <p>Prefer to chat? Message us and we will reply as soon as we can.</p>
            <a href={wa()} className="mt-3 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 font-semibold text-green">
              <MessageCircle size={18} /> WhatsApp us
            </a>
          </div>
        </div>
      </section>
    ),
    others: noEnquiryOrRelatedServices.includes(service.slug) || !otherServices.length ? null : (
      <section>
        <h2 className="font-display text-xl font-bold leading-tight md:text-2xl">Where to next</h2>
        <ul className="mt-4 flex flex-wrap gap-3">
          {otherServices.map((other) => (
            <li key={other.slug}>
              <Link to={`/${other.slug}`} className="rounded-full border px-4 py-2 text-sm hover:bg-cream" style={{ borderColor: other.accent }}>
                {other.nav}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ),
  }

  return (
    <article className="space-y-10">
      <Seo title={service.title} description={service.description} path={`/${service.slug}`} />
      <section
        className={`service-hero grid items-center gap-8 rounded-2xl p-6 md:p-8 ${sectionsLayout.banner ? 'md:grid-cols-2' : ''}`}
        data-service-slug={service.slug}
      >
        <div>
          {service.reassurance && <p className="mb-3 inline-flex rounded-full border border-sage px-4 py-1.5 text-sm font-semibold text-[#006553]">{service.reassurance}</p>}
          <h1 className="font-display text-xl font-bold leading-tight text-[#006553] md:text-2xl">{service.h1}</h1>
          {service.intro && <p className="mt-4 max-w-md text-lg text-[#006553]">{service.intro}</p>}
          {heroConsultationServices.includes(service.slug) && (
            <Link to="/callback" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#006553] px-5 py-2.5 font-semibold text-[#FAF8F2] transition hover:bg-green">
              Book Consultation
            </Link>
          )}
        </div>
        {sectionsLayout.banner && (
          <ServiceImage
            key={service.slug}
            src={service.image}
            alt={service.imageAlt}
            label={service.nav}
            eager
            className="service-hero-image aspect-[4/3] w-[90%] rounded-2xl"
          />
        )}
      </section>
      <div className="space-y-10">
        {sectionsLayout.order.filter((id) => !sectionsLayout.hidden.includes(id)).map((id) => sections[id])}
      </div>
    </article>
  )
}
