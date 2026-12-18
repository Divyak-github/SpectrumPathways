import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

// Signs the admin out after `minutes` without activity and clears cached data from memory.
export function useIdleSignOut(minutes = 30) {
  const navigate = useNavigate()
  const qc = useQueryClient()
  useEffect(() => {
    let timer: number
    const out = async () => {
      await supabase?.auth.signOut()
      qc.clear()
      navigate('/admin/login?timeout=1', { replace: true })
    }
    const reset = () => { window.clearTimeout(timer); timer = window.setTimeout(out, minutes * 60_000) }
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    events.forEach((e) => window.addEventListener(e, reset, { passive: true }))
    reset()
    return () => { window.clearTimeout(timer); events.forEach((e) => window.removeEventListener(e, reset)) }
  }, [minutes, navigate, qc])
}
