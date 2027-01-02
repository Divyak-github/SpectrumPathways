import { useQuery } from '@tanstack/react-query'
import { supabase } from './supabase'

export const GUIDE_TOPICS = ['Starting out', 'At home', 'At school', 'NDIS'] as const
export type GuideTopic = typeof GUIDE_TOPICS[number]
export type GuideTip = { title: string; text: string }
export type Guide = {
  id: string
  slug: string
  title: string
  topic: GuideTopic
  summary: string
  introduction: string
  tips: GuideTip[]
  note: string
  checklist: string[]
  image: string
  image_alt: string
  share_image: string
  month: string
  position: number
  visible: boolean
}

export async function fetchGuides(admin = false): Promise<Guide[]> {
  if (!supabase) throw new Error('Parent guides are not configured.')
  let query = supabase.from('parent_guides').select('*').order('position').order('slug')
  if (!admin) query = query.eq('visible', true)
  const { data, error } = await query
  if (error) throw error
  const guides = data as Guide[]
  return admin ? guides : guides.filter((guide) => guide.visible === true)
}

export function useGuides() {
  return useQuery({ queryKey: ['parent-guides', 'public'], queryFn: () => fetchGuides(), staleTime: 0, gcTime: 0 })
}

export function readingTime(guide: Guide) {
  const text = [guide.title, guide.summary, guide.introduction, guide.note, ...guide.checklist,
    ...guide.tips.flatMap((tip) => [tip.title, tip.text])].join(' ')
  return Math.max(1, Math.ceil(text.trim().split(/\s+/).length / 200))
}
