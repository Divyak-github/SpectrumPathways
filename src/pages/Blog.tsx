import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import GuideCard from '../components/GuideCard'
import Seo from '../components/Seo'
import { SITE } from '../config'
import { useContent } from '../lib/content'
import { GUIDE_TOPICS, useGuides } from '../lib/guides'

const featuredSlug = 'just-had-a-diagnosis-start-with-three-small-steps'
const support = [
  { slug: 'occupational-therapy', label: 'Occupational therapy', image: 'occupational-therapy-icon.svg' },
  { slug: 'speech-pathology', label: 'Speech pathology', image: 'speech-pathology-icon.svg' },
  { slug: 'sensory-gym', label: 'Sensory gym', image: 'sensory-gym-icon.svg' },
  { slug: 'functional-nutrition', label: 'Functional nutrition', image: 'functional-nutrition-icon.svg' },
]

export default function Blog() {
  const [topic, setTopic] = useState<string>('All guides')
  const { data, isFetching, isError } = useGuides()
  const guides = !isFetching && !isError ? data ?? [] : []
  const { site, services } = useContent()
  const featured = guides.find((guide) => guide.slug === featuredSlug)
  const shown = guides.filter((guide) => topic === 'All guides' ? guide.slug !== featured?.slug : guide.topic === topic)
  const email = site.email && !/\[[^\]]*\]/.test(site.email) ? site.email : ''

  return (
    <article className="public-page blog-page">
      <Seo title={`Parent guides | ${SITE.name}`} description="Short, simple guides for parents on home, school and the NDIS." path="/blog" image="/images/parent-guides-pictures/guides-banner.svg" />
      <PageBanner eyebrow="Parent guides" title="Good reads for busy parents"
        text="Short, simple guides for home, school and the NDIS. Most take less time than a cup of tea."
        image="/images/parent-guides-pictures/guides-banner.svg"
        imageAlt="An open book with hills, a path and a rising sun coming out of its pages, beside a warm drink" />
      <div className="page-content space-y-12">
        {isFetching && <p role="status">Loading guides…</p>}
        {isError && <p role="alert">Guides are temporarily unavailable. Please try again later.</p>}
        {featured && topic === 'All guides' && <Link className="guide-feature" to={`/blog/${featured.slug}`}>
          <img src={featured.image} alt="" />
          <div><p className="guide-feature-label">New to all this? Start here</p><h2>{featured.title}</h2><p>{featured.summary}</p><span className="guide-card-link">Read guide <span aria-hidden="true">→</span></span></div>
        </Link>}
        <section>
          <h2>What would you like to read about?</h2>
          <div className="guide-filters" role="group" aria-label="Filter guides by topic">
            {['All guides', ...GUIDE_TOPICS].map((item) => <button key={item} type="button" aria-pressed={topic === item}
              className={topic === item ? 'is-selected' : ''} onClick={() => setTopic(item)}>{item}</button>)}
          </div>
          <div className="guides-grid">
            {shown.map((guide) => <GuideCard key={guide.id} guide={guide} />)}
            <section className="guide-question"><h2>What should we write about next?</h2><p>Send us your question. It could help another family too.</p>
              {email ? <a className="page-action-button" href={`mailto:${email}?subject=${encodeURIComponent('An idea for your next guide')}`}>Ask a question</a> : <p>Our contact email is not currently available.</p>}
            </section>
          </div>
        </section>
        <section><h2>Looking for support?</h2><div className="guide-support">
          {support.filter((item) => services.some((service) => service.slug === item.slug)).map((item) => <Link key={item.slug} to={`/${item.slug}`}>
            <img src={`/images/${item.image}`} alt="" loading="lazy" /><strong>{item.label}</strong><span aria-hidden="true">→</span>
          </Link>)}
        </div></section>
      </div>
    </article>
  )
}
