import { useQuery } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function AdminHome() {
  const session = useQuery({
    queryKey: ['session'],
    queryFn: async () => (await supabase?.auth.getSession())?.data.session ?? null,
  })
  const rows = useQuery({
    queryKey: ['enquiries'],
    enabled: !!session.data,
    queryFn: async () => {
      const { data, error } = await supabase!.from('enquiries').select('*').order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
  if (session.isLoading) return <p className="p-6">Loading…</p>
  if (!session.data) return <Navigate to="/admin/login" replace />
  return (
    <div className="mx-auto max-w-5xl p-6">
      <h1 className="font-display text-2xl font-bold">Enquiries</h1>
      {rows.isError && <p className="mt-4 text-red-700">No access. Ask an admin to add your account.</p>}
      <ul className="mt-4 divide-y">
        {rows.data?.map((r: any) => (
          <li key={r.id} className="py-3">
            <strong>{r.parent_name}</strong> · {r.phone} · child {r.child_age}
            <p className="text-sm">{r.concern}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}
