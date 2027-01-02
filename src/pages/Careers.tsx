import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import PageBanner from '../components/PageBanner'
import Seo from '../components/Seo'
import { SITE } from '../config'
import { useContentQuery } from '../lib/content'
import careers from '../careers.json'

export default function Careers() {
  const { content: { site, layout }, isFetched, isError } = useContentQuery()
  const [selectedRole, setSelectedRole] = useState(careers.roles[0].id)
  const visibleRoles = isFetched && !isError
    ? careers.roles.filter((role) => !layout.careers.hiddenRoles.includes(role.id))
    : []
  const activeRole = visibleRoles.find((role) => role.id === selectedRole) ?? visibleRoles[0]
  const email = site.email && !/\[[^\]]*\]/.test(site.email) ? site.email : ''
  const emailLink = (subject: string) => `mailto:${email}?subject=${encodeURIComponent(subject)}`

  return (
    <article className="public-page careers-page">
      <Seo title={`Join our team | ${SITE.name}`} description="Meet a new children's therapy team opening soon in Melbourne's south-east." path="/careers" />
      <PageBanner
        eyebrow="Join our team"
        title="There's a place here with your name on it"
        text="We're opening soon in Melbourne's south-east, and we'd love to meet people who listen first."
        image="/images/join-our-team-pictures/join-banner.svg"
        imageAlt="Three smiling team members standing beside an empty place marked You"
        action={email ? { label: 'Email us', to: emailLink('Joining your team'), title: email } : undefined}
      />
      <div className="page-content space-y-12">
        {isFetched && !email && <p role="status">Our contact email is not currently available.</p>}
        {isError && <p role="status">Role information is temporarily unavailable. Please try again later.</p>}
        {activeRole && (
          <section aria-labelledby="careers-roles-heading">
            <h2 id="careers-roles-heading">Which one sounds like you?</h2>
            <p className="mt-2">Tap a role to see more.</p>
            <div className="guidance-topic-grid careers-role-grid" role="group" aria-label="Choose a role">
              {visibleRoles.map((role) => (
                <button key={role.id} type="button" className={`guidance-topic${role.id === activeRole.id ? ' is-selected' : ''}`}
                  aria-pressed={role.id === activeRole.id} aria-controls="careers-role-details" onClick={() => setSelectedRole(role.id)}>
                  <img src={role.image} alt="" decoding="async" />
                  <span>{role.name}</span>
                </button>
              ))}
            </div>
            <div id="careers-role-details" className="guidance-answer careers-role-answer" aria-live="polite" aria-atomic="true">
              <div>
                <h3>{activeRole.name}</h3>
                <p>{activeRole.description}</p>
                {email && <a className="page-action-button" href={emailLink(activeRole.name)} title={email}>Email us about this role</a>}
              </div>
              <div className="careers-requirements">
                <h4>What you'll need</h4>
                <ul>
                  {[activeRole.requirement, 'Working with Children Check', 'NDIS Worker Screening Check, if the role needs it'].map((requirement) => (
                    <li key={requirement}><CheckCircle2 size={20} aria-hidden="true" /><span>{requirement}</span></li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
        <section>
          <h2>Why join us now?</h2>
          <div className="careers-benefits">
            {careers.benefits.map((benefit) => (
              <div className="careers-benefit" key={benefit.title}>
                <img src={benefit.image} alt="" loading="lazy" decoding="async" />
                <h3>{benefit.title}</h3>
                <p>{benefit.text}</p>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2>How to join</h2>
          <ol className="steps-grid careers-steps">
            {careers.steps.map((step, index) => (
              <li key={step.title} className="step-card">
                <span className="step-number">{index + 1}</span>
                <div><h3>{step.title}</h3><p>{step.text}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-5">We welcome people of all backgrounds, including people with disability and Aboriginal and Torres Strait Islander peoples. If anything would make applying easier for you, just ask.</p>
        </section>
        <section className="page-cta">
          <div><h2>Don't see your role?</h2><p className="mt-2">Say hello anyway. We'd still love to hear from you.</p></div>
          {email && <a className="page-action-button" href={emailLink('Joining your team')} title={email}>Email us</a>}
        </section>
      </div>
    </article>
  )
}
