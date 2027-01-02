import { useEffect, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { rasterizeSvg } from '../lib/content'
import { fetchGuides, GUIDE_TOPICS, type Guide, type GuideTopic } from '../lib/guides'

export default function GuideEditor({ userId, onDirtyChange }: { userId: string; onDirtyChange: (dirty: boolean) => void }) {
  const queryClient = useQueryClient()
  const [instance] = useState(() => crypto.randomUUID())
  const query = useQuery({
    queryKey: ['parent-guides', 'admin', userId, instance],
    gcTime: 0,
    queryFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured.')
      const { data, error } = await supabase.from('admins').select('user_id').eq('user_id', userId).maybeSingle()
      if (error) throw error
      if (!data) throw new Error('Not an admin.')
      return fetchGuides(true)
    },
  })
  const [guides, setGuides] = useState<Guide[] | null>(null)
  const [baseline, setBaseline] = useState('')
  const [selected, setSelected] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null)
  const dirty = guides !== null && JSON.stringify(guides) !== baseline
  useEffect(() => { onDirtyChange(dirty) }, [dirty, onDirtyChange])
  useEffect(() => {
    if (query.data && guides === null) {
      setGuides(query.data)
      setBaseline(JSON.stringify(query.data))
    }
  }, [query.data, guides])
  if (query.isError) return <p role="alert">Could not load guides. Check that the parent guides database setup has been run and that you are an admin.</p>
  if (!guides) return <p role="status">Loading guides…</p>
  const current = guides.find((guide) => guide.id === selected) ?? guides[0]
  const update = (patch: Partial<Guide>) => setGuides(guides.map((guide) => guide.id === current.id ? { ...guide, ...patch } : guide))
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= guides.length) return
    const list = [...guides]
    ;[list[index], list[target]] = [list[target], list[index]]
    setGuides(list)
  }
  const add = () => {
    let number = 1
    while (guides.some((guide) => guide.slug === `new-guide-${number}`)) number++
    const guide: Guide = {
      id: crypto.randomUUID(), slug: `new-guide-${number}`, title: 'New guide', topic: 'Starting out',
      summary: '', introduction: '', tips: [], note: '', checklist: [], image: '', image_alt: '', share_image: '',
      month: new Date().toLocaleDateString('en-AU', { month: 'long', year: 'numeric' }), position: guides.length, visible: false,
    }
    setGuides([...guides, guide])
    setSelected(guide.id)
  }
  const save = async () => {
    for (const guide of guides) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guide.slug) || guide.slug.length > 100) {
        setMessage({ ok: false, text: 'Each web address must contain lowercase letters, numbers and hyphens only.' }); return
      }
      if (!guide.title.trim() || (guide.visible && (!guide.summary.trim() || !guide.introduction.trim() || !guide.image || !guide.share_image || !guide.month.trim() || !guide.tips.length || !guide.checklist.some((item) => item.trim())))) {
        setMessage({ ok: false, text: 'Each guide needs a title. Visible guides also need a summary, introduction, picture, month, tips and checklist.' }); return
      }
      if (guide.tips.some((tip) => !tip.title.trim() || !tip.text.trim())) {
        setMessage({ ok: false, text: 'Complete or remove every tip before saving.' }); return
      }
    }
    if (new Set(guides.map((guide) => guide.slug)).size !== guides.length) {
      setMessage({ ok: false, text: 'Each guide needs a unique web address.' }); return
    }
    if (!supabase) { setMessage({ ok: false, text: 'Supabase is not configured.' }); return }
    setBusy(true); setMessage(null)
    try {
      const saved = guides.map((guide, position) => ({
        ...guide, position, checklist: guide.checklist.filter((item) => item.trim()),
        share_image: guide.image.startsWith('data:image/png;base64,') ? `/api/guide-image?slug=${encodeURIComponent(guide.slug)}` : guide.share_image,
      }))
      const { error } = await supabase.from('parent_guides').upsert(saved)
      if (error) throw error
      setGuides(saved); setBaseline(JSON.stringify(saved))
      await Promise.all([queryClient.invalidateQueries({ queryKey: ['parent-guides', 'public'] }), queryClient.invalidateQueries({ queryKey: ['parent-guides', 'admin'] })])
      setMessage({ ok: true, text: 'Guides saved.' })
    } catch (error) {
      setMessage({ ok: false, text: error instanceof Error ? error.message : 'Could not save guides.' })
    } finally { setBusy(false) }
  }
  const upload = async (file: File) => {
    setBusy(true); setMessage(null)
    try {
      const isSvg = file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg')
      if (!isSvg && !['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) throw new Error('Please use a PNG, JPEG, WebP or SVG picture.')
      if (file.size > 5 * 1024 * 1024) throw new Error('The picture must be no larger than 5 MB.')
      const bitmap = await createImageBitmap(isSvg ? await rasterizeSvg(file, 800) : file)
      const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * scale))
      canvas.height = Math.max(1, Math.round(bitmap.height * scale))
      try {
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Could not process the picture.')
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      } finally { bitmap.close() }
      const image = canvas.toDataURL('image/png')
      if (image.length > 2_000_000) throw new Error('The processed picture is too large; please choose a simpler picture.')
      setGuides((previous) => previous?.map((guide) => guide.id === current.id ? { ...guide, image, share_image: `/api/guide-image?slug=${encodeURIComponent(guide.slug)}` } : guide) ?? null)
    } catch (error) {
      setMessage({ ok: false, text: error instanceof Error ? error.message : 'Could not upload the picture.' })
    } finally { setBusy(false) }
  }
  const field = (label: string, value: string, change: (value: string) => void, multiline = false) => <label className="admin-field">
    <span className="admin-field-label">{label}</span>
    {multiline ? <textarea className="admin-field-control" rows={4} value={value} onChange={(event) => change(event.target.value)} />
      : <input className="admin-field-control" value={value} onChange={(event) => change(event.target.value)} />}
  </label>
  return <div className="guide-editor">
    <p>New guides are hidden until you choose to show them. Have a therapist or NDIS consultant check content before publishing.</p>
    <ul className="admin-option-list">
      {guides.map((guide, index) => <li className="admin-option-row" key={guide.id}>
        <button type="button" className="admin-add-button" onClick={() => setSelected(guide.id)}>{guide.title}{guide.visible ? '' : ' (hidden draft)'}</button>
        <button type="button" className="admin-icon-button" disabled={index === 0} onClick={() => move(index, -1)} aria-label={`Move ${guide.title} up`}>↑</button>
        <button type="button" className="admin-icon-button" disabled={index === guides.length - 1} onClick={() => move(index, 1)} aria-label={`Move ${guide.title} down`}>↓</button>
      </li>)}
    </ul>
    <button className="admin-add-button" type="button" onClick={add}>Add guide</button>
    {current && <section>
      <h3>{current.title}</h3>
      {field('Title', current.title, (value) => update({ title: value }))}
      {field('Web address after /blog/', current.slug, (value) => update({ slug: value }))}
      <label className="admin-field"><span className="admin-field-label">Topic</span><select className="admin-field-control" value={current.topic} onChange={(event) => update({ topic: event.target.value as GuideTopic })}>
        {GUIDE_TOPICS.map((topic) => <option key={topic}>{topic}</option>)}
      </select></label>
      {field('Short line and search description', current.summary, (value) => update({ summary: value }), true)}
      {field('Introduction', current.introduction, (value) => update({ introduction: value }), true)}
      {field('Month', current.month, (value) => update({ month: value }))}
      <label className="admin-field"><span className="admin-field-label">Picture (PNG, JPEG, WebP or SVG)</span><input type="file" accept=".png,.jpg,.jpeg,.webp,.svg" disabled={busy} onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file); event.target.value = '' }} /></label>
      {current.image && <img src={current.image} alt="" style={{ maxWidth: '16rem' }} />}
      {field('Picture description', current.image_alt, (value) => update({ image_alt: value }))}
      <h4>Numbered tips</h4>
      {current.tips.map((tip, index) => <fieldset key={index}><legend>Tip {index + 1}</legend>
        {field('Heading', tip.title, (value) => update({ tips: current.tips.map((item, i) => i === index ? { ...item, title: value } : item) }))}
        {field('Text', tip.text, (value) => update({ tips: current.tips.map((item, i) => i === index ? { ...item, text: value } : item) }), true)}
        <button type="button" className="admin-reset-link" onClick={() => update({ tips: current.tips.filter((_, i) => i !== index) })}>Remove tip</button>
      </fieldset>)}
      <button type="button" className="admin-add-button" onClick={() => update({ tips: [...current.tips, { title: '', text: '' }] })}>Add tip</button>
      {field('Note (optional)', current.note, (value) => update({ note: value }), true)}
      {field('Checklist (one item per line)', current.checklist.join('\n'), (value) => update({ checklist: value.split('\n') }), true)}
      <label className="admin-toggle"><input type="checkbox" checked={current.visible} onChange={(event) => update({ visible: event.target.checked })} /><span>Show this guide</span></label>
    </section>}
    {message && <p role={message.ok ? 'status' : 'alert'}>{message.text}</p>}
    <button type="button" className="admin-save-button" disabled={busy || !dirty} onClick={() => void save()}>{busy ? 'Saving…' : 'Save guides'}</button>
  </div>
}
