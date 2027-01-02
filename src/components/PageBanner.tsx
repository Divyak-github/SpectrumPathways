import { Link } from 'react-router-dom'

type PageBannerProps = {
  eyebrow?: string
  title: string
  text: string
  image: string
  imageAlt: string
  action?: { label: string; to: string; title?: string }
}

export default function PageBanner({ eyebrow, title, text, image, imageAlt, action }: PageBannerProps) {
  return (
    <section className="page-banner">
      <div className="page-banner-inner">
        <div className="page-banner-copy">
          {eyebrow && <p className="page-banner-eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
          <p className="page-banner-text">{text}</p>
          {action && (
            action.to.startsWith('mailto:')
              ? <a href={action.to} title={action.title} className="page-action-button">{action.label}</a>
              : <Link to={action.to} className="page-action-button">{action.label}</Link>
          )}
        </div>
        <div className="page-banner-art">
          <img src={image} alt={imageAlt} fetchPriority="high" decoding="async" />
        </div>
      </div>
    </section>
  )
}
