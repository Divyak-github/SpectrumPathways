import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export default function EnquiryForm({ source }: { source: string }) {
  const [form, setForm] = useState({ parent_name: '', email: '', phone: '', child_age: '', concern: '' })
  const save = useMutation({
    mutationFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured')
      const { error } = await supabase.from('enquiries').insert({ ...form, email: form.email.trim() || null, source })
      if (error) throw error
    },
  })
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value })
  const field = 'w-full rounded-md border border-green bg-cream px-3 py-2 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-green focus-visible:outline-offset-2'
  const label = 'block text-sm font-semibold text-green'

  if (save.isSuccess) return <p className="rounded-md border border-sage bg-cream p-4">Thanks. We will call you within one working day.</p>
  return (
    <form
      className="grid max-w-md gap-3"
      onSubmit={(e) => { e.preventDefault(); save.mutate() }}
    >
      <label className={label} htmlFor="enquiry-name">Name *</label>
      <input id="enquiry-name" name="parent_name" autoComplete="name" required className={field} value={form.parent_name} onChange={set('parent_name')} />
      <label className={label} htmlFor="enquiry-email">Email</label>
      <input id="enquiry-email" name="email" type="email" autoComplete="email" className={field} value={form.email} onChange={set('email')} />
      <label className={label} htmlFor="enquiry-phone">Phone number *</label>
      <input id="enquiry-phone" name="phone" autoComplete="tel" required className={field} inputMode="tel" value={form.phone} onChange={set('phone')} />
      <label className={label} htmlFor="enquiry-child-age">Child's age</label>
      <input id="enquiry-child-age" name="child_age" className={field} value={form.child_age} onChange={set('child_age')} />
      <label className={label} htmlFor="enquiry-concern">What are you noticing?</label>
      <textarea id="enquiry-concern" name="concern" className={field} rows={3} value={form.concern} onChange={set('concern')} />
      <button
        type="submit"
        disabled={save.isPending}
        className="rounded-md bg-brand px-4 py-2 font-semibold text-cream disabled:opacity-50"
      >
        {save.isPending ? 'Sending…' : 'Request a call back'}
      </button>
      {save.isError && <p className="border-l-4 border-orange pl-3 text-sm text-green">Could not send. Please use WhatsApp instead.</p>}
    </form>
  )
}
