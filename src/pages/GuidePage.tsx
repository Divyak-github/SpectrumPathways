import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import GuideCard from '../components/GuideCard'
import Seo from '../components/Seo'
import { SITE } from '../config'
import { readingTime, useGuides, type Guide } from '../lib/guides'

function GuideContent({ guide, guides }: { guide: Guide; guides: Guide[] }) {
  const [checked, setChecked] = useState<number[]>([])
  const next = guides.filter((item) => item.id !== guide.id)
    .sort((a, b) => Number(b.topic === guide.topic) - Number(a.topic === guide.topic)).slice(0, 3)
  return <article className="public-page guide-page">
    <Seo title={`${guide.title} | ${SITE.name}`} description={guide.summary} path={`/blog/${guide.slug}`} image={guide.share_image} />
    <div className="guide-hero"><div className="guide-hero-inner">
      <div><Link to="/blog">← All guides</Link><h1>{guide.title}</h1><p>{guide.topic} · {readingTime(guide)} min read · {guide.month}</p></div>
      <img src={guide.image} alt={guide.image_alt} />
    </div></div>
    <div className="page-content">
      <div className="guide-body"><div>
        <p className="guide-introduction">{guide.introduction}</p>
        <ol className="guide-tips">{guide.tips.map((tip, index) => <li key={index}><span>{index + 1}</span><div><h2>{tip.title}</h2><p>{tip.text}</p></div></li>)}</ol>
        {guide.note && <aside className="guide-note">{guide.note}</aside>}
        <p className="guide-disclaimer">This guide is general information. It doesn't replace advice from your child's doctor or therapist.</p>
      </div>
      <section className="guide-checklist"><h2>Keep this handy</h2><p>Tap each one as you go.</p>
        <p aria-live="polite">{checked.length} of {guide.checklist.length} done</p>
        {guide.checklist.map((item, index) => <label key={index}><input type="checkbox" checked={checked.includes(index)} onChange={(event) =>
          setChecked(event.target.checked ? [...checked, index] : checked.filter((value) => value !== index))} /><span>{item}</span></label>)}
      </section></div>
      {next.length > 0 && <section className="guide-read-next"><h2>Read next</h2><div className="guides-grid">{next.map((item) => <GuideCard key={item.id} guide={item} />)}</div></section>}
    </div>
  </article>
}

export default function GuidePage() {
  const { slug } = useParams()
  const { data = [], isFetching, isError } = useGuides()
  if (isFetching) return <p role="status" className="page-content">Loading guide…</p>
  if (isError) return <p role="alert" className="page-content">This guide is temporarily unavailable. Please try again later.</p>
  const guide = data.find((item) => item.slug === slug)
  if (!guide) return <div className="page-content"><h1>Guide not found</h1><Link to="/blog">All guides</Link></div>
  return <GuideContent key={guide.id} guide={guide} guides={data} />
}
