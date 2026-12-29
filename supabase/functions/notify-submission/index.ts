// Supabase Edge Function (Deno). Called by Database Webhooks whenever a row is
// inserted into `enquiries` or `intake_forms`, and emails the clinic via Resend.
// The email deliberately leaves out health details: it says who, what and where to look.

const env = (k: string) => Deno.env.get(k)
const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const pretty = (slug: string) => slug.replace(/-/g, ' ').replace(/^\w/, (c) => c.toUpperCase())

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 })
  if (req.headers.get('x-webhook-secret') !== env('WEBHOOK_SECRET')) return new Response('Unauthorized', { status: 401 })

  const payload = await req.json()
  if (payload.type !== 'INSERT') return new Response('Ignored')
  const r = payload.record ?? {}
  const site = env('SITE_URL') ?? 'https://www.spectrumpathways.com.au'

  let subject = ''
  let heading = ''
  let rows: [string, string][] = []
  let link = `${site}/admin`

  if (payload.table === 'enquiries') {
    const isCallback = r.source === 'callback'
    subject = isCallback ? 'New callback request' : 'New website enquiry'
    heading = isCallback ? 'New callback request' : 'New website enquiry'
    rows = [
      ['Name', r.parent_name], ['Email', r.email || '–'], ['Phone', r.phone], ['Child age', r.child_age || '–'],
      ['Page', isCallback ? 'Callback request' : r.source ? pretty(r.source) : '–'],
    ]
  } else if (payload.table === 'intake_forms') {
    subject = 'New intake form received'
    heading = 'New intake form submitted'
    link = `${site}/admin/intake`
    // No child details and no contact details: those stay behind the admin login.
    rows = [
      ['Parent or guardian', String(r.guardian_name ?? '').split(' ')[0] || '–'],
      ['Services', (r.services ?? []).map(pretty).join(', ') || '–'], ['Funding', r.funding || '–'],
    ]
  } else {
    return new Response('Ignored table')
  }

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;color:#006553">
    <h2 style="margin:0 0 16px">${esc(heading)}</h2>
    <table style="width:100%;border-collapse:collapse">
      ${rows.map(([k, v]) => `<tr><td style="padding:8px 0;border-bottom:1px solid #e5e7eb;color:#6b7280;width:40%">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #e5e7eb"><strong>${esc(v)}</strong></td></tr>`).join('')}
    </table>
    <p style="margin:24px 0"><a href="${esc(link)}" style="background:#006553;color:#FAF8F2;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">Open in admin</a></p>
    <p style="font-size:12px;color:#6b7280">Full details, including any health information, are only shown after you sign in.</p>
  </div>`

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env('NOTIFY_FROM') ?? 'Spectrum Pathways <onboarding@resend.dev>',
      to: (env('NOTIFY_TO') ?? '').split(',').map((s) => s.trim()).filter(Boolean),
      subject,
      html,
    }),
  })
  if (!res.ok) {
    console.error('Resend error', res.status, await res.text())
    return new Response('Email failed', { status: 500 })
  }
  return new Response('Sent')
})
