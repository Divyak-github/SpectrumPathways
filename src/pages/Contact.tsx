import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import Seo from '../components/Seo'
import { SITE } from '../config'
import { useContent, useWaLink } from '../lib/content'

export default function Contact() {
  const { site } = useContent()
  const wa = useWaLink()
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`
  const row = 'flex items-start gap-3'
  return (
    <div>
      <Seo title={`Contact | ${SITE.name}`} description={`Contact ${SITE.name} by phone, email or WhatsApp.`} path="/contact" />
      <section className="rounded-2xl bg-[#FAF8F2] p-6 md:p-8">
        <h1 className="font-display text-3xl font-bold text-[#006553] md:text-4xl">Contact us</h1>
        <p className="mt-2 max-w-xl text-lg text-[#006553]">We would love to hear from you. Choose whichever way suits you best.</p>
        <a href={wa()} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#006553] px-5 py-2.5 font-semibold text-[#FAF8F2] transition hover:bg-green"><MessageCircle size={18} /> Message us on WhatsApp</a>
      </section>

      <section className="mt-8 grid overflow-hidden rounded-2xl border border-sage bg-[#E6F1E7] shadow-sm md:grid-cols-2">
        <div className="p-6 text-green">
          <h2 className="font-display text-xl font-bold text-green">Find us</h2>
          <ul className="mt-4 space-y-4">
            <li className={row}><MapPin className="mt-0.5 shrink-0 text-teal" size={18} />
              <span>{site.address}<br /><a href={directions} target="_blank" rel="noreferrer" className="font-semibold text-green underline">Get directions</a></span>
            </li>
            <li className={row}><Phone className="mt-0.5 shrink-0 text-teal" size={18} /><a href={`tel:${site.phone.replace(/[^\d+]/g, '')}`}>{site.phone}</a></li>
            <li className={row}><Mail className="mt-0.5 shrink-0 text-teal" size={18} /><a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li className={row}><Clock className="mt-0.5 shrink-0 text-teal" size={18} /><span>{site.hours.map((h) => <span key={h} className="block">{h}</span>)}</span></li>
          </ul>
        </div>

        <div className="flex flex-col items-center justify-center bg-[#E6F1E7] p-6">
          <div className="contact-location-slideshow" role="img" aria-label="Illustrations of home and school">
            <div className="contact-location-frame contact-location-frame--home" aria-hidden="true">
              <img src="/assets/home-location.png" alt="" className="h-36 w-full object-contain" />
              <span className="rounded-full border border-sage bg-green px-5 py-2 font-semibold text-cream shadow-sm">Home</span>
            </div>
            <div className="contact-location-frame contact-location-frame--school" aria-hidden="true">
              <img src="/assets/school-location.png" alt="" className="h-36 w-full object-contain" />
              <span className="rounded-full border border-sage bg-green px-5 py-2 font-semibold text-cream shadow-sm">School</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
