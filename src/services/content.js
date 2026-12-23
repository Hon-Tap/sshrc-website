import { supabase } from './supabase'

export async function getFeaturedResearch(limit = 3) {
  const { data, error } = await supabase
    .from('research_items')
    .select(
      'id, programme_id, title, slug, summary, category, is_featured, published_at'
    )
    .eq('status', 'published')
    .eq('is_featured', true)
    .order('published_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}

export async function getResearchProgrammes() {
  const { data, error } = await supabase
    .from('research_programmes')
    .select(
      'id, code, slug, short_title, title, tag, pillar, summary, description, topics, questions, cover_image_url, status, is_featured, sort_order, published_at'
    )
    .eq('status', 'published')
    .order('sort_order', { ascending: true })
    .order('published_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function getPublications(limit = 24) {
  const { data, error } = await supabase
    .from('publications')
    .select(
      'id, programme_id, title, slug, summary, abstract, excerpt, authors, reference_code, year, publication_type, pub_type, category, format, file_url, external_url, status, is_featured, published_at, created_at'
    )
    .eq('status', 'published')
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}

export async function getFeaturedPublications(limit = 3) {
  const { data, error } = await supabase
    .from('publications')
    .select(
      'id, title, slug, summary, publication_type, pub_type, category, file_url, external_url, published_at'
    )
    .eq('status', 'published')
    .eq('is_featured', true)
    .order('published_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}

export async function getLatestNews(limit = 24) {
  const { data, error } = await supabase
    .from('news_articles')
    .select(
      'id, title, slug, category, excerpt, cover_image_url, is_featured, published_at'
    )
    .eq('status', 'published')
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}

export async function getNewsBySlug(slug) {
  const { data, error } = await supabase
    .from('news_articles')
    .select(
      'id, title, slug, category, excerpt, content, cover_image_url, is_featured, published_at'
    )
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()

  if (error) throw error
  return data
}

export async function getObservatoryDatasets(limit = 36) {
  const { data, error } = await supabase
    .from('observatory_datasets')
    .select(
      'id, programme_id, title, slug, theme_slug, theme, resource_type, format, coverage, summary, description, file_url, external_url, status, is_featured, published_at, updated_at, created_at'
    )
    .eq('status', 'published')
    .order('is_featured', { ascending: false })
    .order('published_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}

export async function getFloodHotspots(limit = 36) {
  const { data, error } = await supabase
    .from('flood_hotspots')
    .select(
      'id, slug, name, state, severity, latitude, longitude, grid_x, grid_y, geojson, summary, source_note, status, sort_order, updated_at'
    )
    .eq('status', 'published')
    .order('sort_order', { ascending: true })
    .order('updated_at', { ascending: false })
    .limit(limit)

  if (error) throw error
  return data ?? []
}