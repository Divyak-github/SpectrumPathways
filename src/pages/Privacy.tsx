import type { ReactNode } from "react";
import { useContent, type PrivacyContent } from "../lib/content";
import Seo from "../components/Seo";
import { SITE } from "../config";

/* Set to false if the website does not use Google Analytics. */
const usesGoogleAnalytics: boolean = true;

const Detail = ({ value, label }: { value: string; label: string }) =>
  value ? <>{value}</> : <mark className="pp-gap">[{label}]</mark>;

const Out = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </a>
);

type Section = { id: string; title: string; body: ReactNode };

const buildSections = (details: PrivacyContent): Section[] => [
  {
    id: "collect",
    title: "Information we collect",
    body: (
      <>
        <p>We collect only what we reasonably need. Depending on how you deal with us, this may include:</p>
        <ul>
          <li><strong>Contact details:</strong> your name, email, phone number, suburb or address, and your relationship to the child.</li>
          <li><strong>Enquiry details:</strong> your child’s age group, the service you are interested in, and what you tell us in a message, including WhatsApp messages.</li>
          <li><strong>Service details:</strong> your child’s name, date of birth, goals, appointments, session notes and progress.</li>
          <li><strong>Health and disability information:</strong> diagnoses, assessments, reports, medicines and support needs. This is sensitive information.</li>
          <li><strong>Funding and payment details:</strong> invoices, payments, and NDIS number and plan details where they are relevant.</li>
          <li><strong>Family and care details:</strong> emergency contacts, and any court orders or parenting arrangements that affect your child’s care.</li>
          <li><strong>Website information:</strong> described in <a href="#website">section 8</a>.</li>
        </ul>
        <p>Please do not send reports or medical details through our website form. We will arrange a safer way to receive them if they are needed.</p>
      </>
    ),
  },
  {
    id: "how-we-collect",
    title: "How we collect information",
    body: (
      <>
        <p>Where we can, we collect information directly from you, through our website, by phone, email or WhatsApp, on forms, or during appointments. With your consent, or where the law allows, we may also collect it from other people involved in your child’s care, such as a doctor, therapist, school, early childhood service, plan manager or support coordinator.</p>
        <p>WhatsApp is an optional way to communicate with us. We may use it to respond to enquiries and coordinate communication. WhatsApp is a third-party service with its own privacy policy and terms. Please do not send health information, medical details or reports through WhatsApp. If we need these, we will arrange a safer way to receive them.</p>
        <p>If you give us information about someone else, such as another parent, please let them know and show them this policy.</p>
        <p>You can make a general enquiry without giving your name. We usually cannot provide a service without knowing who you and your child are. If you choose not to give us information we need, we may not be able to provide some or all of our services.</p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children and consent",
    body: (
      <>
        <p>A parent or guardian usually gives consent for a young child. There is no fixed age at which a young person can make their own privacy decisions. Where a young person is mature enough to understand what is being asked, we will involve them and may need their own consent.</p>
        <p>We ask for consent before collecting health information, unless the law allows or requires us to collect it without consent. You can withdraw your consent at any time by contacting us. We will explain if this affects the services we can provide.</p>
        <p>We will not publish a child’s name, image or story without separate written consent.</p>
      </>
    ),
  },
  {
    id: "child-safety",
    title: "Child safety and Victorian Child Safe Standards",
    body: (
      <>
        <p>A child is anyone under 18. Victorian organisations are generally required to comply with the Child Safe Standards if they provide services specifically for children, provide facilities for children under their supervision, or involve children in work connected with their services. The exact requirements can depend on the organisation’s activities and any legal exemptions.</p>
        <p>Spectrum Pathways is committed to children’s safety and wellbeing, and to meeting the Victorian Child Safe Standards and other safeguarding obligations that apply to our work. We aim to treat every child with respect, listen to their views, and make our services safe, welcoming and inclusive.</p>
        <p>If you have a concern about a child’s safety, contact us using the details on our <a href="/contact">Contact page</a>. We will take concerns seriously and act in line with our obligations. If a child is in immediate danger, call 000.</p>
        <p>Read the Victorian Government’s guidance on <Out href="https://www.vic.gov.au/who-child-safe-standards-apply">who the Child Safe Standards apply to</Out>.</p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use information",
    body: (
      <>
        <p>We use personal information to:</p>
        <ul>
          <li>respond to your enquiry and tell you when our services are available</li>
          <li>plan, provide and review services for your child and family</li>
          <li>work with other people involved in your child’s care</li>
          <li>manage appointments, invoices, payments and funding claims</li>
          <li>keep children, families and staff safe</li>
          <li>train and supervise staff, and improve our services</li>
          <li>meet our legal, insurance and professional obligations.</li>
        </ul>
        <p>We use information for another purpose only if you agree, if you would reasonably expect it and the law allows it, or if the law requires it.</p>
      </>
    ),
  },
  {
    id: "share",
    title: "When we share information",
    body: (
      <>
        <p>We share only what is needed. This may be with:</p>
        <ul>
          <li>health, education and support professionals involved in your child’s care, where you agree or the law allows</li>
          <li>the NDIA, your plan manager or your support coordinator, where this relates to your child’s supports</li>
          <li>businesses that help us operate, such as website, email, messaging (including WhatsApp), booking, records and payment providers</li>
          <li>our professional advisers and insurers</li>
          <li>government agencies, regulators, courts or police, where the law requires or allows it</li>
          <li>emergency services or child protection, where someone’s safety may be at risk.</li>
        </ul>
        <p>We do not sell personal information.</p>
      </>
    ),
  },
  {
    id: "overseas",
    title: "Information held overseas",
    body: (
      <p>
        Some of our technology providers may store or access information outside Australia. The countries are likely to include{" "}
        <Detail value={details.overseasCountries} label="the United States, and any others used by our email, website and records providers" />
        . Before we disclose personal information overseas, we take the steps the law requires to protect it.
      </p>
    ),
  },
  {
    id: "marketing",
    title: "Updates and marketing",
    body: (
      <p>If you join our interest list, we will use your contact details to send you news about our services. You can stop these messages at any time by using the unsubscribe option or contacting us. We will not use health information for marketing without your consent.</p>
    ),
  },
  {
    id: "website",
    title: "Website, cookies and analytics",
    body: (
      <>
        {usesGoogleAnalytics ? (
          <>
            <p>Our website uses Google Analytics to help us understand how people use it. Google Analytics uses cookies, which are small files stored on your device, and may collect information such as the pages you visit, your device and browser, and your approximate location. We use this to improve the website, not to identify you.</p>
            <p>
              You can block or delete cookies in your browser settings. You can also install the{" "}
              <Out href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out add-on</Out>. The main parts of our website will still work.
            </p>
          </>
        ) : (
          <p>Our website does not use analytics, advertising or tracking cookies. The company that hosts our website may record basic technical information, such as your IP address and the pages requested, to deliver the website and keep it secure.</p>
        )}
        <p>If you contact us through Facebook or Instagram, those services also handle your information under their own privacy policies. Please do not send health information through social media.</p>
      </>
    ),
  },
  {
    id: "security",
    title: "How we store and protect information",
    body: (
      <>
        <p>We store information electronically and sometimes on paper. We take reasonable steps to protect it from misuse, loss and unauthorised access, including limiting access to people who need it for their work. No website, email or storage system is completely secure.</p>
        <p>If a data breach is likely to cause serious harm, we will tell the people affected and the Office of the Australian Information Commissioner, as the law requires.</p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep information",
    body: (
      <>
        <p>We keep health records for at least the time required by Victorian law. For information collected while a person was a child, this is until they turn 25. For information collected when they were an adult, it is seven years after we last provided a service.</p>
        <p>We keep other personal information only while we need it or the law requires it. We then securely destroy it or remove details that could identify you.</p>
      </>
    ),
  },
  {
    id: "access",
    title: "Seeing or correcting your information",
    body: (
      <>
        <p>You can ask to see the personal information we hold about you or your child, or ask us to correct it. Please contact us using the details in <a href="#contact-us">section 14</a>. We may need to confirm your identity and your authority to act for the child.</p>
        <p>We aim to respond within 30 days. There is no charge to make a request. If the law allows a fee for giving access, we will tell you the amount first. If we cannot give access or make a correction, we will explain why in writing and tell you how to complain.</p>
      </>
    ),
  },
  {
    id: "automated",
    title: "Automated decisions",
    body: (
      <p>We do not use computer programs to make decisions that could significantly affect you or your child, such as whether we can offer a service.</p>
    ),
  },
  {
    id: "complaints",
    title: "Questions and complaints",
    body: (
      <>
        <p>If you are worried about how we have handled your information, please contact us in writing so we can try to put it right. If you need help to write to us, tell us and we will assist. We will confirm that we received your complaint, look into it, and aim to give you a written answer within 30 days.</p>
        <p>If you are not satisfied, you can contact:</p>
        <div className="pp-cards">
          <div className="pp-card">
            <h3>Office of the Australian Information Commissioner</h3>
            <p>Complaints about personal information</p>
            <p>
              <a href="tel:1300363992">1300 363 992</a>
              <br />
              <Out href="https://www.oaic.gov.au">oaic.gov.au</Out>
              <br />
              GPO Box 5288, Sydney NSW 2001
            </p>
          </div>
          <div className="pp-card">
            <h3>Health Complaints Commissioner (Victoria)</h3>
            <p>Complaints about health information and health services</p>
            <p>
              <a href="tel:1300582113">1300 582 113</a>
              <br />
              <Out href="https://hcc.vic.gov.au/make-complaint">hcc.vic.gov.au</Out>
              <br />
              GPO Box 4057, Melbourne VIC 3001
            </p>
          </div>
        </div>
      </>
    ),
  },
  {
    id: "contact-us",
    title: "Contact us",
    body: (
      <>
        <p><strong>Privacy Officer, Spectrum Pathways</strong></p>
        <p>
          Email:{" "}
          {details.email ? <a href={`mailto:${details.email}`}>{details.email}</a> : <Detail value="" label="business email" />}
          <br />
          Phone:{" "}
          {details.phone ? <a href={`tel:${details.phone.replace(/[^\d+]/g, "")}`}>{details.phone}</a> : <Detail value="" label="business phone" />}
          <br />
          Post: <Detail value={details.postalAddress} label="business postal address or PO box" />
        </p>
        <p>Please ask if you would like this policy in another format, or if you need an interpreter.</p>
      </>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>We may update this policy when our services or the law change. The current version will always be on our website, with its effective date at the top. If a change significantly affects how we use information we already hold, we will take reasonable steps to tell you.</p>
    ),
  },
];

/* Brand colours only: cream, deep green, teal, sage and orange. */
const css = `
.pp { --cream: #FAF8F2; --green: #006553; --teal: #00937E; --sage: #7BBC86; --orange: #F49401;
  background: var(--cream); color: var(--green); font: 400 17px/1.65 "Open Sans", Arial, sans-serif; padding: clamp(2.5rem, 7vw, 5rem) 1.25rem; }
.pp *, .pp *::before { box-sizing: border-box; }
.pp-inner { max-width: 44rem; margin: 0 auto; }
.pp h1, .pp h2, .pp h3 { color: var(--green); font-family: "Poppins", Arial, sans-serif; font-weight: 600; line-height: 1.25; text-wrap: balance; }
.pp h1 { font-size: clamp(2.25rem, 6vw, 3.25rem); line-height: 1.1; margin: 0 0 0.75rem; }
.pp h2 { font-size: 1.5rem; margin: 0 0 0.875rem; }
.pp h3 { font-size: 1.125rem; margin: 0 0 0.5rem; }
.pp p { margin: 0 0 1rem; }
.pp ul { list-style: disc; margin: 0 0 1rem; padding-left: 1.35rem; }
.pp li { margin-bottom: 0.5rem; padding-left: 0.2rem; }
.pp li::marker { color: var(--teal); }
.pp strong { font-weight: 600; }
.pp a { color: var(--green); text-decoration: underline; text-underline-offset: 0.2em; }
.pp a:focus-visible { outline: 3px solid var(--green); outline-offset: 3px; }
.pp section { border-top: 1px solid var(--sage); padding-top: 2rem; margin-top: 2rem; scroll-margin-top: 6rem; }
.pp section > :last-child { margin-bottom: 0; }
.pp-date { font-weight: 600; }
.pp-contents { border: 2px solid var(--sage); border-radius: 12px; padding: 1.25rem 1.5rem; margin-top: 2rem; }
.pp-contents h2 { font-size: 1.125rem; margin-bottom: 0.75rem; }
.pp-contents ol { list-style: decimal; margin: 0; padding-left: 1.6rem; columns: 17rem 2; column-gap: 2.5rem; }
.pp-contents li { break-inside: avoid; margin-bottom: 0.35rem; }
.pp-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr)); gap: 1rem; }
.pp-card { border: 2px solid var(--sage); border-radius: 12px; padding: 1.25rem; }
.pp-card > :last-child { margin-bottom: 0; }
.pp-gap { background: none; color: inherit; border: 2px dashed var(--orange); padding: 0 0.25rem; }
`;

export default function PrivacyPolicy() {
  const { privacy: details } = useContent();
  const sections = buildSections(details);

  return (
    <div className="pp">
      <Seo title={`Privacy Policy | ${SITE.name}`} description={`How ${SITE.name} collects, uses and protects personal and health information.`} path="/privacy" />
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <article className="pp-inner">
        <h1>Privacy policy</h1>
        <p className="pp-date">
          Effective from <Detail value={details.effectiveDate} label="date of publication" />
        </p>
        <p>Spectrum Pathways supports children with autism, developmental delay and other disabilities, and their families. To do that, we sometimes need personal and health information. This policy explains what we collect, why we collect it, who we share it with, and the choices you have.</p>
        <p>In this policy, “we”, “us” and “our” mean Rapha Integrated Services Pty Ltd (ABN 54 704 822 702), trading as Spectrum Pathways. We handle personal information under the Privacy Act 1988 (Cth), including the Australian Privacy Principles, and health information under the Health Records Act 2001 (Vic).</p>

        <nav className="pp-contents" aria-labelledby="pp-contents-title">
          <h2 id="pp-contents-title">On this page</h2>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        {sections.map((s, i) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`}>
            <h2 id={`${s.id}-title`}>
              {i + 1}. {s.title}
            </h2>
            {s.body}
          </section>
        ))}
      </article>
    </div>
  );
}
