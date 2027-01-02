import { Link } from 'react-router-dom'
import { Clock, Mail, Phone } from 'lucide-react'
import { SITE } from '../config'
import { useContent } from '../lib/content'

const withoutPlaceholder = (value: string) => /\[[^\]]*\]/.test(value) ? '' : value
const footerServiceSlugs = ['occupational-therapy', 'sensory-gym', 'speech-pathology', 'functional-nutrition']

export default function Footer() {
  const { site, services, footer, layout } = useContent()
  const phone = withoutPlaceholder(site.phone)
  const email = withoutPlaceholder(site.email)
  const hours = site.hours.map(withoutPlaceholder).filter(Boolean)
  const abn = withoutPlaceholder(site.abn) || '54 704 822 702'
  const footerServices = footerServiceSlugs.flatMap((slug) => {
    const service = services.find((item) => item.slug === slug)
    return service ? [service] : []
  })

  return (
    <footer className={`compact-footer${site.whatsapp ? ' compact-footer--whatsapp' : ''}`}>
      <div className="compact-footer__inner">
        <div className="compact-footer__groups">
          <section className="compact-footer__first-nations">
            <h3>First Nations</h3>
            <p>{footer.firstNationsAcknowledgement}</p>
          </section>

          {layout.footer.services && <nav className="compact-footer__services" aria-label="Services">
            <h3>Services</h3>
            <ul className="compact-footer__links">
              {footerServices.map((service) => <li key={service.slug}><Link to={`/${service.slug}`}>{service.nav}</Link></li>)}
            </ul>
          </nav>}

          {layout.footer.about && <nav className="compact-footer__about" aria-label="About">
            <h3>About</h3>
            <ul className="compact-footer__links">
              <li><Link to="/about">About</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/blog">Parent guides</Link></li>
              <li><Link to="/family-guidance">Family guidance</Link></li>
              <li><Link to="/callback">Request a call back</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/privacy">Privacy policy</Link></li>
            </ul>
          </nav>}

          {layout.footer.contact && <div className="compact-footer__contact">
            <h3>Contact</h3>
            {phone && <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}><Phone size={16} aria-hidden="true" className="compact-footer__icon" /><span>{phone}</span></a>}
            {email && <a href={`mailto:${email}`}><Mail size={16} aria-hidden="true" className="compact-footer__icon" /><span>{email}</span></a>}
            {hours.length > 0 && <div className="compact-footer__hours">
              <Clock size={16} aria-hidden="true" className="compact-footer__icon" />
              <div>{hours.map((line, index) => <p key={`${index}-${line}`}>{line}</p>)}</div>
            </div>}
          </div>}
        </div>

        {layout.footer.bottomBar && <div className="compact-footer__bottom">
          <p>© {SITE.name} {new Date().getFullYear()} · ABN {abn}. All Rights Reserved.</p>
        </div>}
      </div>
    </footer>
  )
}
