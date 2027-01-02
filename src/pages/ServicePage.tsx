import { Fragment } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Check, MessageCircle } from 'lucide-react'
import Seo from '../components/Seo'
import NutritionLunchbox from '../components/NutritionLunchbox'
import ServiceImage from '../components/ServiceImage'
import EnquiryForm from '../components/EnquiryForm'
import NotFound from './NotFound'
import { SERVICE_PLACES, SERVICE_PLACES_TITLE, useContent, useWaLink } from '../lib/content'

const noEnquiryOrRelatedServices = ['occupational-therapy', 'sensory-gym', 'speech-pathology', 'functional-nutrition']
const noEnquiryServices = noEnquiryOrRelatedServices
const heroConsultationServices = ['occupational-therapy', 'sensory-gym', 'speech-pathology', 'functional-nutrition']
const occupationalTherapyConcerns = [
  { image: '/images/busy-mornings.svg', label: 'Busy mornings' },
  { image: '/images/fussy-eating.svg', label: 'Fussy eating' },
  { image: '/images/handwriting.svg', label: 'Handwriting' },
  { image: '/images/itchy-clothes.svg', label: 'Itchy clothes' },
  { image: '/images/big-feelings.svg', label: 'Big feelings' },
  { image: '/images/joining-in.svg', label: 'Joining in at school' },
]
const sensoryGymActivities = [
  { image: '/images/swing.svg', label: 'Swing' },
  { image: '/images/climb.svg', label: 'Climb' },
  { image: '/images/jump.svg', label: 'Jump' },
  { image: '/images/crawl.svg', label: 'Crawl' },
  { image: '/images/balance.svg', label: 'Balance' },
  { image: '/images/touch.svg', label: 'Touch' },
]
const speechPathologyConcerns = [
  { image: '/images/finding-words.svg', label: 'Finding words' },
  { image: '/images/being-understood.svg', label: 'Being understood' },
  { image: '/images/understanding.svg', label: 'Understanding others' },
  { image: '/images/following-instructions.svg', label: 'Following instructions' },
  { image: '/images/using-pictures.svg', label: 'Using pictures' },
  { image: '/images/connecting.svg', label: 'Connecting with others' },
]
const sensoryGymOtherCards = [
  { slug: 'occupational-therapy', label: 'Occupational therapy', image: '/images/occupational-therapy.svg' },
  { slug: 'speech-pathology', label: 'Speech pathology', image: '/images/speech-pathology.svg' },
  { slug: 'functional-nutrition', label: 'Functional nutrition', image: '/images/functional-nutrition.svg' },
]
const speechPathologyPlaces = [
  { image: '/images/home.svg', title: 'At home', text: 'Asking for a snack, playing together and bedtime stories.' },
  { image: '/images/school.svg', title: 'At school', text: 'Joining in at group time and chatting in the playground.' },
  { image: '/images/our-centre.svg', title: 'At our centre', text: 'Practising new words and ideas through play.' },
]
const speechPathologyOtherCards = [
  { slug: 'sensory-gym', label: 'Sensory gym', image: '/images/sensory-gym-hammock.svg' },
  { slug: 'occupational-therapy', label: 'Occupational therapy', image: '/images/occupational-therapy.svg' },
  { slug: 'functional-nutrition', label: 'Functional nutrition', image: '/images/functional-nutrition.svg' },
]
const nutritionConcerns = [
  { image: '/images/fussy-eating.svg', label: 'Fussy eating' },
  { image: '/images/new-foods.svg', label: 'Trying new foods' },
  { image: '/images/textures-and-smells.svg', label: 'Textures and smells' },
  { image: '/images/lunchboxes.svg', label: 'Packing lunchboxes' },
  { image: '/images/calmer-mealtimes.svg', label: 'Calmer mealtimes' },
  { image: '/images/cooking-together.svg', label: 'Cooking together' },
]
const nutritionFaqs = [
  { question: 'What is functional nutrition?', answer: "It looks at how food fits your child's whole day: their routines, their senses and what they like. It sits alongside your child's medical care and doesn't replace it." },
  { question: 'Will my child have to eat new foods?', answer: "No. Children can look, touch and smell first, and move on when they're ready." },
  { question: 'What about allergies or a special diet?', answer: "Tell us when we talk, and keep following your doctor's or dietitian's advice." },
  { question: "Can we use our child's NDIS funding?", answer: "We can work with self-managed and plan-managed NDIS plans. We are not an NDIS registered provider yet, so we can't work with NDIA-managed plans." },
]
const nutritionOtherCards = [
  { slug: 'sensory-gym', label: 'Sensory gym', image: '/images/sensory-gym-hammock.svg' },
  { slug: 'occupational-therapy', label: 'Occupational therapy', image: '/images/occupational-therapy.svg' },
  { slug: 'speech-pathology', label: 'Speech pathology', image: '/images/speech-pathology.svg' },
]

export default function ServicePage() {
  const { slug } = useParams()
  const { site, services, layout } = useContent()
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
  const isSensoryGym = service.slug === 'sensory-gym'
  const isSpeechPathology = service.slug === 'speech-pathology'
  const isFunctionalNutrition = service.slug === 'functional-nutrition'
  const hasFullWidthBanner = isSensoryGym || isSpeechPathology || isFunctionalNutrition
  const sensoryGymFaqs = [...faqs]
  const addSensoryFaq = (question: string, answer: string) => {
    if (!sensoryGymFaqs.some((faq) => faq.question.trim().toLowerCase() === question.toLowerCase())) {
      sensoryGymFaqs.push({ question, answer })
    }
  }
  addSensoryFaq('Do I need a referral?', 'No referral is required to contact us. We can help you understand your options and next steps.')
  addSensoryFaq('Can support be adapted for my child?', 'Yes. Sessions are shaped around your child’s needs, strengths, comfort and goals.')
  const sensoryGymVisitItems = help.length > 0 ? help : [
    "Activities matched to your child's sensory preferences",
    'Therapist-guided sessions',
    'A short parent debrief after each visit',
  ]
  const sensoryGymOtherServices = sensoryGymOtherCards.map((card) => ({
    ...card,
    service: services.find((item) => item.slug === card.slug),
  }))
  const speechPathologyFaqs = [...faqs]
  if (!speechPathologyFaqs.length) {
    speechPathologyFaqs.push({
      question: 'How soon can my child start speaking in sentences?',
      answer: 'Every child is different and has different needs. We assess and tailor our plans to suit your child’s pace, and set realistic goals to work towards together.',
    })
  }
  for (const faq of [
    { question: 'Do I need a referral?', answer: 'No referral is required to contact us. We can help you understand your options and next steps.' },
    { question: 'Can support be adapted for my child?', answer: 'Yes. Sessions are shaped around your child’s needs, strengths, comfort and goals.' },
  ]) {
    if (!speechPathologyFaqs.some((item) => item.question.trim().toLowerCase() === faq.question.toLowerCase())) {
      speechPathologyFaqs.push(faq)
    }
  }
  const speechPathologyOtherServices = speechPathologyOtherCards.map((card) => ({
    ...card,
    service: services.find((item) => item.slug === card.slug),
  }))
  const functionalNutritionOtherServices = nutritionOtherCards
    .map((card) => ({ ...card, service: services.find((item) => item.slug === card.slug) }))
    .filter((card) => card.service)
  const pageOtherServices = isSpeechPathology
    ? speechPathologyOtherServices
    : isFunctionalNutrition ? functionalNutritionOtherServices : sensoryGymOtherServices
  const nutritionHelp = service.help.length ? service.help : nutritionConcerns.map((concern) => concern.label)
  const nutritionFaqItems = faqs.length ? faqs : nutritionFaqs

  const sections: Record<string, JSX.Element | null> = {
    points: isSensoryGym ? (
      <div key="points" className="space-y-[52px]">
        <section>
          <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display font-bold leading-tight">Six ways to play and move</h2>
              <p className="mt-3 !text-base !leading-[1.6]">Every child enjoys movement differently. We match the activities to what yours likes.</p>
            </div>
            <Link to="/intake-form" className="inline-flex min-h-12 flex-none items-center justify-center rounded-full bg-green px-6 font-semibold text-cream">
              Tell us about your child
            </Link>
          </div>
          <ul className="mt-7 grid grid-cols-3 gap-x-3 gap-y-6 md:grid-cols-6 md:gap-4">
            {sensoryGymActivities.map((activity) => (
              <li key={activity.label} className="text-center">
                <img src={activity.image} alt="" loading="lazy" decoding="async" className="mx-auto aspect-square w-full max-w-[136px] object-contain" />
                <span className="mt-2 block font-display text-[15px] font-semibold leading-snug text-[#006553] md:text-[17px]">
                  {activity.label}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
          <img
            src="/images/our-centre.svg"
            alt="Two staff members welcoming a child at the centre"
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full rounded-[20px] bg-[#E1ECDC] object-cover"
          />
          <div>
            <h2 className="font-display font-bold leading-tight">Every visit includes</h2>
            <ul className="mt-5 grid gap-4">
              {sensoryGymVisitItems.map((point) => (
                <li key={point} className="flex items-center gap-4">
                  <span className="flex h-12 w-12 flex-none items-center justify-center rounded-[14px] bg-[#F49401]">
                    <Check className="text-[#006553]" size={24} strokeWidth={3} aria-hidden="true" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <section className="rounded-[20px] bg-[#E1ECDC] p-6 md:p-8">
            <h2 className="font-display font-bold leading-tight">Questions parents ask</h2>
            <div className="mt-4 divide-y divide-[#7BBC86] border-y border-[#7BBC86]">
              {sensoryGymFaqs.map((faq, index) => (
                <details key={faq.question} className="py-4" open={index === 0}>
                  <summary className="cursor-pointer font-semibold">{faq.question}</summary>
                  <p className="mt-3">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
          <img
            src="/images/parents-questions.svg"
            alt="Parents raising their hands to ask a therapist questions"
            loading="lazy"
            decoding="async"
            className="min-h-[220px] w-full rounded-[20px] object-contain"
          />
        </div>
      </div>
    ) : isSpeechPathology ? (
      <div key="points" className="space-y-[52px]">
        <section>
          <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display font-bold leading-tight">{service.helpTitle || 'A speech pathologist can help with'}</h2>
              <p className="mt-3 !text-base !leading-[1.6]">{service.helpIntro || 'You don’t need the right words for it. Tell us what you’ve noticed and we take it from there.'}</p>
            </div>
            <Link to="/callback" className="inline-flex min-h-12 flex-none items-center justify-center rounded-full bg-green px-6 font-semibold text-cream">
              Tell us what you’ve noticed
            </Link>
          </div>
          <ul className="mt-7 grid grid-cols-3 gap-x-3 gap-y-6 md:grid-cols-6 md:gap-4">
            {speechPathologyConcerns.map((concern) => (
              <li key={concern.label} className="text-center">
                <img src={concern.image} alt="" loading="lazy" decoding="async" className="mx-auto aspect-square w-full max-w-[136px] object-contain" />
                <span className="mt-2 block font-display text-[15px] font-semibold leading-snug text-[#006553] md:text-[17px]">
                  {concern.label}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display font-bold leading-tight">Where those skills are used</h2>
          <ul className="mt-5 grid gap-4 md:grid-cols-3">
            {speechPathologyPlaces.map((place) => (
              <li key={place.title} className="overflow-hidden rounded-[20px] bg-[#E1ECDC]">
                <img src={place.image} alt="" loading="lazy" decoding="async" className="aspect-[4/3] w-full object-contain" />
                <div className="p-5">
                  <h3 className="font-display font-semibold">{place.title}</h3>
                  <p className="mt-2">{place.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <section className="rounded-[20px] bg-[#E1ECDC] p-6 md:p-8">
            <h2 className="font-display font-bold leading-tight">Questions parents ask</h2>
            <div className="mt-4 divide-y divide-[#7BBC86] border-y border-[#7BBC86]">
              {speechPathologyFaqs.map((faq, index) => (
                <details key={faq.question} className="py-4" open={index === 0}>
                  <summary className="cursor-pointer font-semibold">{faq.question}</summary>
                  <p className="mt-3">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
          <section className="flex flex-col items-start justify-between rounded-[20px] bg-[#F49401] p-6 md:p-8">
            <h2 className="font-display font-bold leading-tight text-[#006553]">Ready to talk about your child?</h2>
            <Link to="/callback" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[#006553] px-6 font-semibold text-cream">
              Book Free Consultation
            </Link>
          </section>
        </div>
      </div>
    ) : isFunctionalNutrition ? (
      <div key="points" className="space-y-10">
        <section>
          <div className="flex flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display font-bold leading-tight">{service.helpTitle || 'What happens at your table?'}</h2>
              <p className="mt-3 !text-base !leading-[1.6]">{service.helpIntro || "Every family's mealtimes are different. Tell us about yours and we'll start there."}</p>
            </div>
            <Link to="/callback" className="inline-flex min-h-12 flex-none items-center justify-center rounded-full bg-[#006553] px-6 font-semibold text-[#FAF8F2]">
              Tell us about mealtimes
            </Link>
          </div>
          <ul className="mt-7 grid grid-cols-3 gap-x-3 gap-y-6 md:grid-cols-6 md:gap-4">
            {nutritionConcerns.map((concern, index) => (
              <li key={`${index}-${nutritionHelp[index] ?? concern.label}`} className="text-center">
                <img src={concern.image} alt="" loading="lazy" decoding="async" className="mx-auto aspect-square w-full max-w-[136px] object-contain" />
                <span className="mt-2 block font-display text-[15px] font-semibold leading-snug text-[#006553] md:text-[17px]">
                  {nutritionHelp[index] || concern.label}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <NutritionLunchbox />

        <section>
          <h2 className="font-display font-bold leading-tight">{service.benefitsTitle || 'Food fits into the whole day'}</h2>
          <img
            src="/images/consultation-3-steps.svg"
            alt="Consult, review and assess, then create a plan."
            loading="lazy"
            decoding="async"
            className="mt-5 w-full rounded-[20px] object-contain"
          />
        </section>

        <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
          <section className="home-faq rounded-[20px] bg-[#E1ECDC] p-6 md:p-8">
            <h2 className="font-display font-bold leading-tight">{service.faqsTitle || 'Questions parents ask'}</h2>
            <div className="mt-4 divide-y divide-[#7BBC86] border-y border-[#7BBC86]">
              {nutritionFaqItems.map((faq, index) => (
                <details key={faq.question} className="py-4" open={index === 0}>
                  <summary className="cursor-pointer font-semibold">{faq.question}</summary>
                  <p className="mt-3">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
          <section className="flex flex-col items-start justify-between rounded-[20px] bg-[#F49401] p-6 md:p-8">
            <h2 className="font-display font-bold leading-tight text-[#006553]">Let’s talk about your child’s mealtimes</h2>
            <Link to="/callback" className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[#006553] px-6 font-semibold text-[#FAF8F2]">
              Book Free Consultation
            </Link>
          </section>
        </div>
      </div>
    ) : (
      <div key="points" className={isOccupationalTherapy ? 'space-y-[52px]' : 'space-y-10'}>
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
                  <img src={concern.image} alt="" loading="lazy" decoding="async" className="mx-auto aspect-square w-full max-w-[136px] object-contain" />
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
          {site.whatsapp && <div>
            <p>Prefer to chat? Message us and we will reply as soon as we can.</p>
            <a href={wa()} className="mt-3 inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 font-semibold text-green">
              <MessageCircle size={18} /> WhatsApp us
            </a>
          </div>}
        </div>
      </section>
    ),
    others: isSensoryGym || isSpeechPathology || isFunctionalNutrition ? (pageOtherServices.length > 0 ? (
      <section>
        <h2 className="font-display font-bold leading-tight">Our other services</h2>
        <ul className="mt-5 grid gap-4 md:grid-cols-3">
          {pageOtherServices.map(({ slug, label, image, service: otherService }) => {
            const content = (
              <>
                <ServiceImage
                  src={isFunctionalNutrition ? image : otherService?.image || image}
                  alt=""
                  label={label}
                  className="aspect-square w-1/3 max-w-[112px] shrink-0 bg-[#7BBC86]"
                  fit="contain"
                />
                <span className="flex flex-1 items-center justify-between gap-2 px-3 py-4 font-display font-semibold text-[#006553]">
                  {label}
                  {otherService && <ArrowRight className="flex-none text-[#F49401]" size={22} strokeWidth={3} aria-hidden="true" />}
                </span>
              </>
            )
            const cardClass = 'flex h-full min-h-[112px] items-center overflow-hidden rounded-[20px] bg-[#E1ECDC]'
            return (
              <li key={slug}>
                {otherService
                  ? <Link to={`/${slug}`} className={`group ${cardClass} transition hover:bg-[#d7e7d2]`}>{content}</Link>
                  : <div className={cardClass}>{content}</div>}
              </li>
            )
          })}
        </ul>
      </section>
    ) : null) : noEnquiryOrRelatedServices.includes(service.slug) || !otherServices.length ? null : (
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
    <article className={isFunctionalNutrition ? 'functional-nutrition-page w-full' : hasFullWidthBanner ? 'w-full' : 'space-y-10'}>
      <Seo title={service.title} description={service.description} path={`/${service.slug}`} />
      <section
        className={hasFullWidthBanner
          ? 'w-full border-b-[14px] border-[#006553] bg-[#E1ECDC]'
          : `service-hero grid items-center gap-8 rounded-2xl p-6 md:p-8 ${sectionsLayout.banner ? 'md:grid-cols-2' : ''}`}
        data-service-slug={service.slug}
      >
        {hasFullWidthBanner ? (
          <div className={`mx-auto grid max-w-[1140px] items-center gap-8 px-6 pt-8 ${sectionsLayout.banner ? 'md:min-h-[420px] md:grid-cols-2 md:pt-0' : 'md:min-h-[300px]'}`}>
            <div className="py-4 md:py-10">
              {service.reassurance && !/\bopening\s+soon\b/i.test(service.reassurance) && (
                <p className="mb-6 inline-flex rounded-full bg-cream px-5 py-2 text-sm font-semibold text-[#006553]">
                  {service.reassurance}
                </p>
              )}
              <h1 className={`font-display font-bold leading-tight text-[#006553] ${isFunctionalNutrition ? '' : 'text-xl md:text-2xl'}`}>
                {isSpeechPathology ? 'Every child has something to say' : service.h1}
              </h1>
              <p className="mt-4 max-w-md text-lg text-[#006553]">
                {isSpeechPathology
                  ? 'Speech pathology for children. Support to understand others, share what they need and connect with the people around them.'
                  : service.intro}
              </p>
              {heroConsultationServices.includes(service.slug) && (
                <Link to="/callback" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#006553] px-6 py-3 font-semibold text-[#FAF8F2] transition hover:bg-green">
                  Book Free Consultation
                </Link>
              )}
            </div>
            {sectionsLayout.banner && (
              <div className="flex h-full items-end justify-center">
                <img
                  src={isFunctionalNutrition
                    ? '/images/functional-nutrition-banner.svg'
                    : isSpeechPathology ? '/images/speech-pathology-banner.svg' : '/images/sensory-gym-banner.svg'}
                  alt={isSpeechPathology ? 'A speaking mouth above three picture cards' : isFunctionalNutrition ? 'A bowl of vegetables with an apple and half an avocado' : 'A sensory gym with a hammock, swing, climbing wall, tunnel and ball'}
                  fetchPriority="high"
                  decoding="async"
                  className={`mx-auto aspect-[4/3] w-full max-w-[560px] object-contain object-bottom ${isFunctionalNutrition ? 'max-h-[360px] md:max-h-[420px]' : 'md:max-h-[400px]'}`}
                />
              </div>
            )}
          </div>
        ) : (
          <>
            <div>
              {service.reassurance && <p className="mb-3 inline-flex rounded-full border border-sage px-4 py-1.5 text-sm font-semibold text-[#006553]">{service.reassurance}</p>}
              <h1 className="font-display text-xl font-bold leading-tight text-[#006553] md:text-2xl">{service.h1}</h1>
              {service.intro && <p className="mt-4 max-w-md text-lg text-[#006553]">{service.intro}</p>}
              {heroConsultationServices.includes(service.slug) && (
                <Link to="/callback" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#006553] px-5 py-2.5 font-semibold text-[#FAF8F2] transition hover:bg-green">
                  Book Free Consultation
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
          </>
        )}
      </section>
      <div className={hasFullWidthBanner ? 'mx-auto w-full max-w-[1140px] space-y-[52px] px-6 py-[52px]' : 'space-y-10'}>
        {sectionsLayout.order.filter((id) => !sectionsLayout.hidden.includes(id)).map((id) => (
          <Fragment key={id}>{sections[id]}</Fragment>
        ))}
      </div>
    </article>
  )
}
