import Seo from '../components/Seo'
import { SITE } from '../config'

const H = ({ children }: { children: React.ReactNode }) => <h2 className="mt-8 font-display text-xl font-bold">{children}</h2>

export default function Privacy() {
  return (
    <article className="mx-auto max-w-2xl">
      <Seo title={`Privacy Policy | ${SITE.name}`} description={`How ${SITE.name} collects, uses and protects personal and health information.`} path="/privacy" />

      {/* DELETE THIS NOTICE once the [bracketed] items are filled in and a professional has reviewed the page */}
      <p className="mb-6 rounded-lg border border-sage bg-cream p-4 text-sm text-green">
        Template only. Fill in the [bracketed] items and have this reviewed before publishing, then delete this box.
      </p>

      <h1 className="font-display text-3xl font-bold">Privacy policy</h1>
      <p className="mt-3">Last updated: [date]. This policy explains how [legal business name] ({SITE.name}, [ABN]) handles personal and health information.</p>

      <H>What we collect</H>
      <p className="mt-2">Through our enquiry, callback and intake forms we collect your child's name, age group for callback requests, date of birth and school or childcare; your name, contact details and address; referral details; health information such as diagnoses, concerns, other providers and medical notes; and funding details such as NDIS participation and plan type or an NDIS number. A callback request also includes the service you are interested in, your suburb and preferred call time.</p>

      <H>Why we collect it</H>
      <p className="mt-2">To respond to your enquiry, assess whether our services suit your child, plan and deliver services, manage funding and invoicing, and meet our legal and professional obligations.</p>

      <H>Who can see it</H>
      <p className="mt-2">Only authorised staff who sign in to our private admin area. We do not sell your information or use it for advertising. We use these providers to run our website and systems: Supabase (database), Vercel (website hosting) and Resend (staff notification emails, which contain a first name, service interest and funding type for intake submissions, or a name, email, phone number, child age group and page for general enquiries and callback requests). If you contact us on WhatsApp, that conversation is also handled by WhatsApp. [Add any other providers, for example your practice management system.]</p>

      <H>How we protect it</H>
      <p className="mt-2">Connections to this website are encrypted. Intake records can only be read by signed-in, authorised staff, access to the intake list is logged, and staff sessions end automatically after a period of inactivity. [Add any further measures that apply to your practice.]</p>

      <H>Where it is stored</H>
      <p className="mt-2">Our database is hosted in [region, for example Sydney, Australia]. Some providers may process data outside Australia. [Confirm and describe.]</p>

      <H>How long we keep it</H>
      <p className="mt-2">We keep records for [retention period, based on your professional and legal requirements], then securely delete or de-identify them.</p>

      <H>Your rights</H>
      <p className="mt-2">You can ask to access or correct the information we hold, or ask us to delete it where the law allows. Contact us at [email address] or [phone].</p>

      <H>Complaints</H>
      <p className="mt-2">Contact us first at [email address]. If you are not satisfied, you can complain to the Office of the Australian Information Commissioner at oaic.gov.au.</p>
    </article>
  )
}
