// After `vite build`: write static HTML for every route (title, meta, canonical,
// og:image and readable content inside #root) so crawlers and link previews work.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { loadEnv } from 'vite'

const config = readFileSync('src/config.ts', 'utf8')
const pick = (k) => config.match(new RegExp(`${k}:\\s*'([^']*)'`))[1]

// Saved admin edits are read at build time so titles, descriptions and headings in the static HTML match the site.
// Falls back to the built-in defaults if Supabase is unreachable.
async function loadOverrides(env = process.env, required = false) {
  const url = env.VITE_SUPABASE_URL, key = env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return {}
  try {
    const res = await fetch(`${url}/rest/v1/site_content?select=key,value`, { headers: { apikey: key, Authorization: `Bearer ${key}` } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return Object.fromEntries((await res.json()).map((r) => [r.key, r.value]))
  } catch (e) {
    if (required) throw new Error(`Could not load careers visibility: ${e.message}`)
    console.warn('Could not load saved site content, using defaults:', e.message)
    return {}
  }
}
const ov = await loadOverrides()
const str = (d, v) => (typeof v === 'string' && v.trim() ? v.trim() : d)
const arr = (d, v) => { const a = Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim()) : []; return a.length ? a : d }
const optionalArr = (v) => Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).map((x) => x.trim()) : []
const optionalText = (v) => typeof v === 'string' ? v.trim() : ''
const img = (d, v) => (typeof v === 'string' && (v.startsWith('/images/') || v.startsWith('https://')) ? v : d)
const serviceExtras = (x) => ({
  reassurance: optionalText(x?.reassurance),
  trust: optionalArr(x?.trust),
  helpTitle: optionalText(x?.helpTitle),
  helpIntro: optionalText(x?.helpIntro),
  help: optionalArr(x?.help),
  placesTitle: optionalText(x?.placesTitle),
  places: Array.isArray(x?.places) ? x.places.filter((c) => c && typeof c === 'object').map((c) => ({
    title: optionalText(c.title), text: optionalText(c.text), image: img('', c.image),
  })) : [],
  benefitsTitle: optionalText(x?.benefitsTitle),
  benefits: Array.isArray(x?.benefits) ? x.benefits.filter((c) => c && typeof c === 'object').map((c) => ({
    title: optionalText(c.title), text: optionalText(c.text),
  })) : [],
  stepsTitle: optionalText(x?.stepsTitle),
  steps: Array.isArray(x?.steps) ? x.steps.filter((c) => c && typeof c === 'object').map((c) => ({
    title: optionalText(c.title), text: optionalText(c.text),
  })) : [],
  faqsTitle: optionalText(x?.faqsTitle),
  faqs: Array.isArray(x?.faqs) ? x.faqs.filter((c) => c && typeof c === 'object').map((c) => ({
    question: optionalText(c.question), answer: optionalText(c.answer),
  })) : [],
})

const SITE_URL = pick('url'), NAME = pick('name')
const CITY = str(pick('city'), ov.site?.city), DESC = str(pick('description'), ov.site?.description)
const HOME_HEADLINE = str('Support that helps your child grow at their own pace.', ov.home?.headline)
const HOME_IMAGE = img('/images/hero.jpg', ov.home?.heroImage)

const RESERVED = ['admin', 'about', 'blog', 'careers', 'family-guidance', 'intake-form', 'privacy', 'contact', 'callback', 'assets', 'images', 'api', 'login', 'sitemap', 'robots']
const slugOk = (v) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length <= 60 && !RESERVED.includes(v)
const hex = (d, v) => (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v) ? v : d)
const SERVICE_ACCENTS = ['#006553', '#00937E', '#7BBC86', '#F49401']
const accent = (d, v) => {
  const color = hex(d, v).toUpperCase()
  return SERVICE_ACCENTS.includes(color) ? color : '#00937E'
}
function buildServices(raw) {
  const baseList = JSON.parse(readFileSync('src/content.json', 'utf8'))
  if (Array.isArray(raw)) {
    const seen = new Set(), out = []
    for (const x of raw) {
      const slug = typeof x?.slug === 'string' ? x.slug : '', nav = str('', x?.nav)
      if (!slugOk(slug) || seen.has(slug) || !nav) continue
      seen.add(slug)
      out.push({ slug, nav, title: str(`${nav} | ${NAME}`, x.title), description: str('', x.description), h1: str(nav, x.h1),
        intro: str('', x.intro), points: arr([], x.points), image: img('', x.image), accent: accent('#00937E', x.accent), visible: x.visible !== false,
        ...serviceExtras(x) })
    }
    if (out.length) return out
  }
  const map = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  return baseList.map((b) => {
    const x = map[b.slug] ?? {}
    return { ...b, nav: str(b.nav, x.nav), title: str(b.title, x.title), description: str(b.description, x.description),
      h1: str(b.h1, x.h1), intro: str(b.intro, x.intro), points: arr(b.points, x.points), image: img(b.image, x.image), accent: accent(b.accent, x.accent), visible: true,
      ...serviceExtras(x) }
  })
}
const services = buildServices(ov.services).filter((x) => x.visible)
const template = readFileSync('dist/index.html', 'utf8')
writeFileSync('dist/blog-shell.html', template)
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

const imageFor = (rel) => (rel && rel.startsWith('https://') ? rel : rel && existsSync(`public${rel}`) ? `${SITE_URL}${rel}` : null)

function render({ path, title, description, image, body }) {
  const url = `${SITE_URL}${path}`
  const tags = [
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(NAME)}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}" />`,
  ]
  if (image) tags.push(`<meta property="og:image" content="${image}" />`)
  return template
    .replace(/<title>.*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace('</head>', `    ${tags.join('\n    ')}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
}

// Service pages
for (const s of services) {
  const help = s.help.length ? s.help : s.points
  const places = s.places.filter((card) => card.title && card.text)
  const benefits = s.benefits.filter((card) => card.title && card.text)
  const steps = s.steps.filter((card) => card.title && card.text)
  const faqs = s.faqs.filter((faq) => faq.question && faq.answer)
  const body = `<article class="mx-auto max-w-3xl space-y-10"><section class="grid items-center gap-8 ${s.image ? 'md:grid-cols-2' : ''}"><div>${s.reassurance ? `<p>${esc(s.reassurance)}</p>` : ''}<h1>${esc(s.h1)}</h1><p>${esc(s.intro)}</p></div>${s.image ? `<img class="aspect-[4/3] w-full rounded-2xl object-cover" src="${esc(s.image)}" alt="${esc(s.imageAlt ?? '')}">` : ''}</section>${s.trust.length ? `<ul class="flex flex-wrap justify-center gap-3 border-y border-sage py-5">${s.trust.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${help.length || s.helpTitle || s.helpIntro ? `<section><h2>${esc(s.helpTitle || `What ${s.nav} can help with`)}</h2>${s.helpIntro ? `<p>${esc(s.helpIntro)}</p>` : ''}<ul>${help.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></section>` : ''}${places.length ? `<section><h2>${esc(s.placesTitle || `Where ${s.nav.toLowerCase()} skills are used`)}</h2><div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${places.map((x) => `<article>${x.image ? `<img src="${esc(x.image)}" alt="">` : ''}<h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></article>`).join('')}</div></section>` : ''}${benefits.length ? `<section><h2>${esc(s.benefitsTitle || 'What you can expect')}</h2><div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${benefits.map((x) => `<article><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></article>`).join('')}</div></section>` : ''}${steps.length ? `<section><h2>${esc(s.stepsTitle || 'How to get started')}</h2><ol>${steps.map((x, i) => `<li><strong>${i + 1}. ${esc(x.title)}</strong><p>${esc(x.text)}</p></li>`).join('')}</ol></section>` : ''}${faqs.length ? `<section><h2>${esc(s.faqsTitle || 'Questions parents ask')}</h2>${faqs.map((x) => `<details><summary>${esc(x.question)}</summary><p>${esc(x.answer)}</p></details>`).join('')}</section>` : ''}</article>`
  const html = render({
    path: `/${s.slug}`, title: s.title, description: s.description,
    image: imageFor(s.image) ?? imageFor('/images/og-default.jpg'), body,
  })
  mkdirSync(`dist/${s.slug}`, { recursive: true })
  writeFileSync(`dist/${s.slug}/index.html`, html)
}

// Intake form page
{
  const title = `Intake Form | ${NAME}`
  const description = `Start with ${NAME}: complete our online intake and referral form for your child.`
  const body = `<article><h1>Intake form</h1><p>${esc(description)}</p></article>`
  mkdirSync('dist/intake-form', { recursive: true })
  writeFileSync('dist/intake-form/index.html', render({ path: '/intake-form', title, description, image: imageFor('/images/og-default.jpg'), body }))
}

// About page
{
  const title = `About | ${NAME}`
  const description = `Learn how ${NAME} began and the values that guide our support for families.`
  const body = `<article><section><h1 class="font-display text-2xl font-bold">Our values</h1><figure class="mx-auto mt-5 w-full max-w-xs"><img class="aspect-square w-full rounded-xl border border-sage object-cover" src="/assets/values/1-compassion.png" alt="Illustration representing compassion" width="768" height="768"><figcaption class="mt-3 text-center text-lg font-semibold text-green">Compassion</figcaption></figure></section><section class="mt-10"><h2 class="font-display text-2xl font-bold">Started by a parent who needed it too</h2><p class="mt-5">Learn how ${esc(NAME)} began and the values that guide our support for families.</p></section></article>`
  mkdirSync('dist/about', { recursive: true })
  writeFileSync('dist/about/index.html', render({ path: '/about', title, description, image: imageFor('/images/og-default.jpg'), body }))
}

// Family guidance page
{
  const title = `Family guidance | ${NAME}`
  const description = 'After a diagnosis, parents are often handed reports, referrals and forms all at once. We sit down with you, go through what you have, and help you choose the next step.'
  const topics = [
    'Understand what your child’s reports are saying',
    'List questions for your paediatrician or therapist',
    'Compare services and what they cost',
    'Prepare for an NDIS meeting or plan review',
    'Keep goals, appointments and documents in one place',
  ]
  const body = `<article><h1>Know what to do next</h1><p>${esc(description)}</p><h2>We can help you</h2><ul>${topics.map((topic) => `<li>${esc(topic)}</li>`).join('')}</ul><p>Family guidance does not replace medical or therapy advice, and we do not diagnose.</p><p><a href="/callback">Book Consultation</a></p></article>`
  mkdirSync('dist/family-guidance', { recursive: true })
  writeFileSync('dist/family-guidance/index.html', render({ path: '/family-guidance', title, description, image: imageFor('/images/og-default.jpg'), body }))
}

// Careers page
{
  const careers = JSON.parse(readFileSync('src/careers.json', 'utf8'))
  const careerOverrides = await loadOverrides(loadEnv(process.env.NODE_ENV || 'production', process.cwd(), 'VITE_'), true)
  const hidden = Array.isArray(careerOverrides.layout?.careers?.hiddenRoles) ? careerOverrides.layout.careers.hiddenRoles : []
  const roles = careers.roles.filter((role) => !hidden.includes(role.id))
  const email = str(pick('email'), careerOverrides.site?.email)
  const emailLink = (subject) => email && !/\[[^\]]*\]/.test(email) ? `mailto:${email}?subject=${encodeURIComponent(subject)}` : ''
  const emailAction = (label, subject) => emailLink(subject) ? `<a href="${esc(emailLink(subject))}" title="${esc(email)}">${label}</a>` : ''
  const title = `Join our team | ${NAME}`
  const description = "Meet a new children's therapy team opening soon in Melbourne's south-east."
  const body = `<article><h1>There's a place here with your name on it</h1><p>We're opening soon in Melbourne's south-east, and we'd love to meet people who listen first.</p>${emailAction('Email us', 'Joining your team')}${roles.length ? `<section><h2>Which one sounds like you?</h2><p>Tap a role to see more.</p>${roles.map((role) => `<section><h3>${esc(role.name)}</h3><p>${esc(role.description)}</p><h4>What you'll need</h4><ul><li>${esc(role.requirement)}</li><li>Working with Children Check</li><li>NDIS Worker Screening Check, if the role needs it</li></ul>${emailAction('Email us about this role', role.name)}</section>`).join('')}</section>` : ''}<section><h2>Why join us now?</h2>${careers.benefits.map((benefit) => `<h3>${esc(benefit.title)}</h3><p>${esc(benefit.text)}</p>`).join('')}</section><section><h2>How to join</h2><ol>${careers.steps.map((step) => `<li><h3>${esc(step.title)}</h3><p>${esc(step.text)}</p></li>`).join('')}</ol><p>We welcome people of all backgrounds, including people with disability and Aboriginal and Torres Strait Islander peoples. If anything would make applying easier for you, just ask.</p></section><section><h2>Don't see your role?</h2><p>Say hello anyway. We'd still love to hear from you.</p>${emailAction('Email us', 'Joining your team')}</section></article>`
  mkdirSync('dist/careers', { recursive: true })
  writeFileSync('dist/careers/index.html', render({ path: '/careers', title, description, image: imageFor('/images/join-our-team-pictures/join-banner.svg'), body }))
}

// Privacy page
{
  const title = `Privacy Policy | ${NAME}`
  const description = `How ${NAME} collects, uses and protects personal and health information.`
  const privacy = {
    effectiveDate: str('[date of publication]', ov.privacy?.effectiveDate),
    overseasCountries: str('[the United States, and any others used by our email, website and records providers]', ov.privacy?.overseasCountries),
    email: str('', ov.privacy?.email),
    phone: str('', ov.privacy?.phone),
    postalAddress: str('', ov.privacy?.postalAddress),
  }
  const body = `<article class="mx-auto max-w-3xl"><h1 class="font-display text-3xl font-bold">Privacy policy</h1><p class="mt-3">Effective from [date of publication]</p><p class="mt-2">Spectrum Pathways supports children with autism, developmental delay and other disabilities, and their families. To do that, we sometimes need personal and health information. This policy explains what we collect, why we collect it, who we share it with, and the choices you have.</p><p class="mt-2">In this policy, “we”, “us” and “our” mean Rapha Integrated Services Pty Ltd (ABN 54 704 822 702), trading as Spectrum Pathways. We handle personal information under the Privacy Act 1988 (Cth), including the Australian Privacy Principles, and health information under the Health Records Act 2001 (Vic).</p>
<h2 class="mt-8 font-display text-xl font-bold">1. Information we collect</h2><p class="mt-2">We collect only what we reasonably need. Depending on how you deal with us, this may include:</p><ul class="mt-2 list-disc space-y-2 pl-6"><li><strong>Contact details:</strong> your name, email, phone number, suburb or address, and your relationship to the child.</li><li><strong>Enquiry details:</strong> your child’s age group, the service you are interested in, and what you tell us in a message.</li><li><strong>Service details:</strong> your child’s name, date of birth, goals, appointments, session notes and progress.</li><li><strong>Health and disability information:</strong> diagnoses, assessments, reports, medicines and support needs. This is sensitive information.</li><li><strong>Funding and payment details:</strong> invoices, payments, and NDIS number and plan details where they are relevant.</li><li><strong>Family and care details:</strong> emergency contacts, and any court orders or parenting arrangements that affect your child’s care.</li><li><strong>Website information:</strong> described in section 8.</li></ul><p class="mt-2">Please do not send reports or medical details through our website form. We will arrange a safer way to receive them if they are needed.</p>
<h2 class="mt-8 font-display text-xl font-bold">2. How we collect information</h2><p class="mt-2">Where we can, we collect information directly from you, through our website, by phone or email, on forms, or during appointments. With your consent, or where the law allows, we may also collect it from other people involved in your child’s care, such as a doctor, therapist, school, early childhood service, plan manager or support coordinator.</p><p class="mt-2">If you give us information about someone else, such as another parent, please let them know and show them this policy.</p><p class="mt-2">You can make a general enquiry without giving your name. We usually cannot provide a service without knowing who you and your child are. If you choose not to give us information we need, we may not be able to provide some or all of our services.</p>
<h2 class="mt-8 font-display text-xl font-bold">3. Children and consent</h2><p class="mt-2">A parent or guardian usually gives consent for a young child. There is no fixed age at which a young person can make their own privacy decisions. Where a young person is mature enough to understand what is being asked, we will involve them and may need their own consent.</p><p class="mt-2">We ask for consent before collecting health information, unless the law allows or requires us to collect it without consent. You can withdraw your consent at any time by contacting us. We will explain if this affects the services we can provide.</p><p class="mt-2">We will not publish a child’s name, image or story without separate written consent.</p>
<h2 class="mt-8 font-display text-xl font-bold">4. How we use information</h2><p class="mt-2">We use personal information to:</p><ul class="mt-2 list-disc space-y-2 pl-6"><li>respond to your enquiry and tell you when our services are available</li><li>plan, provide and review services for your child and family</li><li>work with other people involved in your child’s care</li><li>manage appointments, invoices, payments and funding claims</li><li>keep children, families and staff safe</li><li>train and supervise staff, and improve our services</li><li>meet our legal, insurance and professional obligations.</li></ul><p class="mt-2">We use information for another purpose only if you agree, if you would reasonably expect it and the law allows it, or if the law requires it.</p>
<h2 class="mt-8 font-display text-xl font-bold">5. When we share information</h2><p class="mt-2">We share only what is needed. This may be with:</p><ul class="mt-2 list-disc space-y-2 pl-6"><li>health, education and support professionals involved in your child’s care, where you agree or the law allows</li><li>the NDIA, your plan manager or your support coordinator, where this relates to your child’s supports</li><li>businesses that help us operate, such as website, email, booking, records and payment providers</li><li>our professional advisers and insurers</li><li>government agencies, regulators, courts or police, where the law requires or allows it</li><li>emergency services or child protection, where someone’s safety may be at risk.</li></ul><p class="mt-2">We do not sell personal information.</p>
<h2 class="mt-8 font-display text-xl font-bold">6. Information held overseas</h2><p class="mt-2">Some of our technology providers may store or access information outside Australia. The countries are likely to include [the United States, and any others used by our email, website and records providers]. Before we disclose personal information overseas, we take the steps the law requires to protect it.</p>
<h2 class="mt-8 font-display text-xl font-bold">7. Updates and marketing</h2><p class="mt-2">If you join our interest list, we will use your contact details to send you news about our services. You can stop these messages at any time by using the unsubscribe option or contacting us. We will not use health information for marketing without your consent.</p>
<h2 class="mt-8 font-display text-xl font-bold">8. Website, cookies and analytics</h2><p class="mt-2">Our website uses Google Analytics to help us understand how people use it. Google Analytics uses cookies, which are small files stored on your device, and may collect information such as the pages you visit, your device and browser, and your approximate location. We use this to improve the website, not to identify you.</p><p class="mt-2">You can block or delete cookies in your browser settings. You can also install the <a class="underline" href="https://tools.google.com/dlpage/gaoptout">Google Analytics opt-out add-on</a>. The main parts of our website will still work.</p><p class="mt-2">If you contact us through Facebook or Instagram, those services also handle your information under their own privacy policies. Please do not send health information through social media.</p>
<h2 class="mt-8 font-display text-xl font-bold">9. How we store and protect information</h2><p class="mt-2">We store information electronically and sometimes on paper. We take reasonable steps to protect it from misuse, loss and unauthorised access, including limiting access to people who need it for their work. No website, email or storage system is completely secure.</p><p class="mt-2">If a data breach is likely to cause serious harm, we will tell the people affected and the Office of the Australian Information Commissioner, as the law requires.</p>
<h2 class="mt-8 font-display text-xl font-bold">10. How long we keep information</h2><p class="mt-2">We keep health records for at least the time required by Victorian law. For information collected while a person was a child, this is until they turn 25. For information collected when they were an adult, it is seven years after we last provided a service.</p><p class="mt-2">We keep other personal information only while we need it or the law requires it. We then securely destroy it or remove details that could identify you.</p>
<h2 class="mt-8 font-display text-xl font-bold">11. Seeing or correcting your information</h2><p class="mt-2">You can ask to see the personal information we hold about you or your child, or ask us to correct it. Please contact us using the details in section 14. We may need to confirm your identity and your authority to act for the child.</p><p class="mt-2">We aim to respond within 30 days. There is no charge to make a request. If the law allows a fee for giving access, we will tell you the amount first. If we cannot give access or make a correction, we will explain why in writing and tell you how to complain.</p>
<h2 class="mt-8 font-display text-xl font-bold">12. Automated decisions</h2><p class="mt-2">We do not use computer programs to make decisions that could significantly affect you or your child, such as whether we can offer a service.</p>
<h2 class="mt-8 font-display text-xl font-bold">13. Questions and complaints</h2><p class="mt-2">If you are worried about how we have handled your information, please contact us in writing so we can try to put it right. If you need help to write to us, tell us and we will assist. We will confirm that we received your complaint, look into it, and aim to give you a written answer within 30 days.</p><div class="mt-4 overflow-x-auto"><table class="w-full min-w-[36rem] border-collapse text-left"><thead><tr><th class="border border-sage p-3">Organisation</th><th class="border border-sage p-3">Can help with</th><th class="border border-sage p-3">Contact</th></tr></thead><tbody><tr><td class="border border-sage p-3">Office of the Australian Information Commissioner</td><td class="border border-sage p-3">Complaints about personal information</td><td class="border border-sage p-3">1300 363 992<br><a class="underline" href="https://www.oaic.gov.au">oaic.gov.au</a><br>GPO Box 5288, Sydney NSW 2001</td></tr><tr><td class="border border-sage p-3">Health Complaints Commissioner (Victoria)</td><td class="border border-sage p-3">Complaints about health information and health services</td><td class="border border-sage p-3">1300 582 113<br><a class="underline" href="https://hcc.vic.gov.au/make-complaint">hcc.vic.gov.au</a><br>GPO Box 4057, Melbourne VIC 3001</td></tr></tbody></table></div>
<h2 class="mt-8 font-display text-xl font-bold">14. Contact us</h2><p class="mt-2"><strong>Privacy Officer, Spectrum Pathways</strong></p>${privacy.email ? `<p class="mt-2">Email: ${esc(privacy.email)}</p>` : ''}${privacy.phone ? `<p class="mt-2">Phone: ${esc(privacy.phone)}</p>` : ''}${privacy.postalAddress ? `<p class="mt-2">Post: ${esc(privacy.postalAddress)}</p>` : ''}${!privacy.email && !privacy.phone && !privacy.postalAddress ? '<p class="mt-2">Contact details are not available yet.</p>' : ''}<p class="mt-2">Please ask if you would like this policy in another format, or if you need an interpreter.</p>
<h2 class="mt-8 font-display text-xl font-bold">15. Changes to this policy</h2><p class="mt-2">We may update this policy when our services or the law change. The current version will always be on our website, with its effective date at the top. If a change significantly affects how we use information we already hold, we will take reasonable steps to tell you.</p></article>`
  const renderedBody = body
    .replace('[date of publication]', () => esc(privacy.effectiveDate))
    .replace('[the United States, and any others used by our email, website and records providers]', () => esc(privacy.overseasCountries))
    .replace('<p class="mt-2">Post:', '<p class="mt-2 whitespace-pre-line">Post:')
  mkdirSync('dist/privacy', { recursive: true })
  writeFileSync('dist/privacy/index.html', render({ path: '/privacy', title, description, image: imageFor('/images/og-default.jpg'), body: renderedBody }))
}

// Contact page
{
  const title = `Contact | ${NAME}`
  const description = `Contact ${NAME} by phone, email or WhatsApp.`
  mkdirSync('dist/contact', { recursive: true })
  writeFileSync('dist/contact/index.html', render({ path: '/contact', title, description, image: imageFor('/images/og-default.jpg'), body: `<article><h1>Contact us</h1><p>${esc(description)}</p><section class="mt-8 grid overflow-hidden rounded-2xl border border-sage bg-[#E6F1E7] shadow-sm md:grid-cols-2"><div class="p-6 text-green"><h2 class="font-display text-xl font-bold text-green">Find us</h2><p class="mt-4">${esc(description)}</p></div><div class="flex flex-col items-center justify-center bg-[#E6F1E7] p-6"><div class="contact-location-slideshow" role="img" aria-label="Illustrations of home and school"><div class="contact-location-frame contact-location-frame--home"><img src="/assets/home-location.png" alt="" width="1387" height="768"><span class="rounded-full border border-sage bg-green px-5 py-2 font-semibold text-cream shadow-sm">Home</span></div><div class="contact-location-frame contact-location-frame--school"><img src="/assets/school-location.png" alt="" width="1213" height="768"><span class="rounded-full border border-sage bg-green px-5 py-2 font-semibold text-cream shadow-sm">School</span></div></div></div></section></article>` }))
}

// Callback request page
{
  const title = `Request a call back | ${NAME}`
  const description = `Tell ${NAME} a little about your child and request a call back.`
  const body = `<article><h1>Request a call back</h1><p>${esc(description)}</p></article>`
  mkdirSync('dist/callback', { recursive: true })
  writeFileSync('dist/callback/index.html', render({ path: '/callback', title, description, image: imageFor('/images/og-default.jpg'), body }))
}

// Home page (overwrites dist/index.html with the same app shell plus static content)
const homeBody = `<article><h1>${esc(HOME_HEADLINE)}</h1><p>${esc(DESC)}</p><ul>${services.map((s) => `<li><a href="/${s.slug}">${esc(s.nav)}</a></li>`).join('')}</ul></article>`
writeFileSync('dist/index.html', render({
  path: '/', title: `${NAME} | Child therapy${CITY ? ` in ${CITY}` : ''}`, description: DESC,
  image: imageFor(HOME_IMAGE) ?? imageFor('/images/og-default.jpg'), body: homeBody,
}))

const urls = ['', '/about', '/careers', '/family-guidance', '/intake-form', '/privacy', '/contact', '/callback', ...services.map((s) => `/${s.slug}`)]
writeFileSync('dist/sitemap-base.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`)
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${SITE_URL}/sitemap.xml\n`)
console.log(`Prerendered ${urls.length} routes`)
