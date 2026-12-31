// Supabase Edge Function (Deno). Called by the "Publish site" button in the admin area.
// Checks the caller is a signed-in admin, then triggers a Vercel deploy hook so the site rebuilds
// with the latest saved content. The deploy hook URL stays here as a secret and never reaches the browser.
import { createClient } from 'npm:@supabase/supabase-js@2'

const SITE_URL = (Deno.env.get('SITE_URL') ?? 'https://www.spectrumpathways.com.au').replace(/\/+$/, '')
const SITE_ORIGINS = new Set([
  SITE_URL,
  SITE_URL.replace('://www.', '://'),
  'https://www.spectrumpathways.com.au',
  'https://spectrumpathways.com.au',
])

function corsFor(req: Request) {
  const origin = req.headers.get('Origin') ?? ''
  const isLocalhost = /^http:\/\/localhost(?::\d+)?$/.test(origin)
  const allowed = SITE_ORIGINS.has(origin) || isLocalhost
  return {
    'Access-Control-Allow-Origin': allowed ? origin : SITE_URL,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  }
}
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsFor(req), 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsFor(req) })
  if (req.method !== 'POST') return json(req, { error: 'Method not allowed' }, 405)

  const hook = Deno.env.get('VERCEL_DEPLOY_HOOK_URL')
  if (!hook || !hook.startsWith('https://api.vercel.com/v1/integrations/deploy/')) {
    return json(req, { error: 'Publishing is not set up yet (the deploy hook is missing).' }, 500)
  }

  // Act as the signed-in user so database rules apply to them
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
  })
  const { data: { user } } = await sb.auth.getUser()
  if (!user) return json(req, { error: 'Please sign in again.' }, 401)
  const { data: admin } = await sb.from('admins').select('user_id').eq('user_id', user.id).maybeSingle()
  if (!admin) return json(req, { error: 'You are not authorised to publish.' }, 403)

  // At most one publish per minute
  const { data: state } = await sb.from('site_content').select('value').eq('key', 'publish_state').maybeSingle()
  const last = state?.value?.at ? new Date(state.value.at).getTime() : 0
  if (Date.now() - last < 60_000) return json(req, { error: 'A publish was just started. Please wait a minute.' }, 429)

  const res = await fetch(hook, { method: 'POST' })
  if (!res.ok) {
    console.error('Vercel deploy hook failed', res.status, await res.text())
    return json(req, { error: 'Vercel did not accept the request. Check the deploy hook.' }, 502)
  }

  const now = new Date().toISOString()
  await sb.from('site_content').upsert({ key: 'publish_state', value: { at: now }, updated_at: now, updated_by: user.id })
  return json(req, { ok: true })
})
