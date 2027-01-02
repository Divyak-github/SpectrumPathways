import { Link } from 'react-router-dom'
import { readingTime, type Guide } from '../lib/guides'

export default function GuideCard({ guide }: { guide: Guide }) {
  return (
    <Link className="guide-card" to={`/blog/${guide.slug}`}>
      <img src={guide.image} alt="" loading="lazy" decoding="async" />
      <div className="guide-card-copy">
        <p>{guide.topic} · {readingTime(guide)} min read</p>
        <h3>{guide.title}</h3>
        <p className="guide-card-summary">{guide.summary}</p>
        <span className="guide-card-link">Read guide <span aria-hidden="true">→</span></span>
      </div>
    </Link>
  )
}
