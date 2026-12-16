import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export default function EnquiryForm({ source }: { source: string }) {
  const [form, setForm] = useState({ parent_name: '', phone: '', child_age: '', concern: '' })
  const save = useMutation({
    mutationFn: async () => {
      if (!supabase) throw new Error('Supabase is not configured')
      const { error } = await supabase.from('enquiries').insert({ ...form, source })
      if (error) throw error
    },
  })
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm({ ...form, [k]: e.target.value })
  const field = 'w-full rounded-md border border-ink/20 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand'

  if (save.isSuccess) return <p className="rounded-md bg-white p-4">Thanks. We will call you within one working day.</p>
  return (
    <div className="grid gap-3 max-w-md">
      <input className={field} placeholder="Your name" value={form.parent_name} onChange={set('parent_name')} />
      <input className={field} placeholder="Phone number" inputMode="tel" value={form.phone} onChange={set('phone')} />
      <input className={field} placeholder="Child's age" value={form.child_age} onChange={set('child_age')} />
      <textarea className={field} placeholder="What are you noticing?" rows={3} value={form.concern} onChange={set('concern')} />
      <button
        onClick={() => save.mutate()}
        disabled={save.isPending || !form.parent_name || !form.phone}
        className="rounded-md bg-brand px-4 py-2 font-semibold text-white disabled:opacity-50"
      >
        {save.isPending ? 'Sending…' : 'Request a call back'}
      </button>
      {save.isError && <p className="text-sm text-red-700">Could not send. Please use WhatsApp instead.</p>}
    </div>
  )
}
