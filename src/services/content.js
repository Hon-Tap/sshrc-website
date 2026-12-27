import { supabase } from './supabase'

function isMissingColumnOrSchemaError(error) {
  const msg = (error?.message || '').toLowerCase()
  return (
    error?.code === '42703' ||
    error?.code === 'PGRST204' ||
    msg.includes('does not exist') ||
    msg.includes('schema cache') ||
    msg.includes('column')
  )
}

function toTimestamp(row) {
  const raw = row?.published_at || row?.updated_at || row?.created_at || null
  const ts = raw ? new Date(raw).getTime() : 0
  return Number.isFinite(ts) ? ts : 0
}

function sortRows(rows, { preferFeatured = false, orderBy = 'published_at', ascending = false } = {}) {
  const list = Array.isArray(rows) ? [...rows] : []
  list.sort((a, b) => {
    if (preferFeatured) {
      const featDiff = Number(Boolean(b?.is_featured)) - Number(Boolean(a?.is_featured))
      if (featDiff !== 0) return featDiff
    }

    if (orderBy === 'sort_order') {
      const aOrder = Number.isFinite(Number(a?.sort_order)) ? Number(a.sort_order) : 9999
      const bOrder = Number.isFinite(Number(b?.sort_order)) ? Number(b.sort_order) : 9999
      if (aOrder !== bOrder) return ascending ? aOrder - bOrder : bOrder - aOrder
    }

    const diff = toTimestamp(b) - toTimestamp(a)
    return ascending ? -diff : diff
  })
  return list
}

async function fetchPublishedResilient(
  table,
  {
    limit = null,
    featuredOnly = false,
    slug = null,
    preferFeatured = false,
    orderCandidates = ['published_at', 'created_at'],
    ascending = false,
  } = {}
) {
  let lastError = null

  for (const orderCol of orderCandidates) {
    let query = supabase.from(table).select('*').eq('status', 'published')

    if (slug) {
      query = query.eq('slug', slug).maybeSingle()
      const { data, error } = await query
      if (!error) return data ?? null
      lastError = error
      if (!isMissingColumnOrSchemaError(error)) throw error
      continue
    }

    if (featuredOnly) {
      query = query.eq('is_featured', true)
    }

    if (preferFeatured) {
      query = query.order('is_featured', { ascending: false })
    }

    query = query.order(orderCol, { ascending, nullsFirst: false })

    if (limit) {
      query = query.limit(limit)
    }

    const { data, error } = await query
    if (!error) return data ?? []

    lastError = error
    if (!isMissingColumnOrSchemaError(error)) throw error
  }

  // Final fallback: fetch without server-side ordering/featured sort if schema drifted
  let fallback = supabase.from(table).select('*').eq('status', 'published')
  if (slug) {
    const { data, error } = await fallback.eq('slug', slug).maybeSingle()
    if (error) throw error
    return data ?? null
  }

  const { data, error } = await fallback
  if (error) throw error ?? lastError

  const normalized = sortRows(data ?? [], {
    preferFeatured,
    orderBy: orderCandidates.includes('sort_order') ? 'sort_order' : 'published_at',
    ascending,
  })
  return limit ? normalized.slice(0, limit) : normalized
}

function normalizeResearchItem(row) {
  const programme =
    row.programme ??
    row.track ??
    row.pillar ??
    row.lens ??
    row.category ??
    row.theme ??
    'Governance & Peace'

  return {
    ...row,
    category: row.category ?? programme,
    programme,
    summary: row.summary ?? row.abstract ?? '',
    methodology: row.methodology ?? row.methodology_notes ?? row.ethics_notes ?? '',
    cover_image_url: row.cover_image_url ?? row.cover_url ?? '',
    is_featured: Boolean(row.is_featured),
  }
}

function normalizePublication(row) {
  const category = row.category ?? row.pub_type ?? row.publication_type ?? row.type ?? 'Policy Brief'
  return {
    ...row,
    category,
    pub_type: row.pub_type ?? category,
    publication_type: row.publication_type ?? category,
    summary: row.summary ?? row.abstract ?? row.excerpt ?? '',
    file_url: row.file_url ?? row.pdf_url ?? '',
    external_url: row.external_url ?? row.doi_url ?? '',
    cover_image_url: row.cover_image_url ?? row.cover_url ?? '',
    is_featured: Boolean(row.is_featured),
  }
}

function normalizeDataset(row) {
  const coverage =
    row.geographic_coverage ?? row.coverage ?? row.state ?? row.region ?? ''
  const county =
    row.county ??
    row.county_name ??
    row.admin2 ??
    row.admin2_name ??
    row.district ??
    row.locality ??
    ''

  return {
    ...row,
    coverage,
    geographic_coverage: row.geographic_coverage ?? coverage,
    county,
    theme: row.theme ?? row.category ?? 'Flood & Climate Watch',
    theme_slug: row.theme_slug ?? 'flood-climate-watch',
    resource_type: row.resource_type ?? row.type ?? row.format ?? 'Dataset',
    summary: row.summary ?? row.description ?? '',
    file_url: row.file_url ?? row.dataset_url ?? '',
    external_url: row.external_url ?? row.source_url ?? '',
    is_featured: Boolean(row.is_featured),
  }
}

function normalizeHotspot(row) {
  const lat = Number(row.latitude ?? row.lat)
  const lng = Number(row.longitude ?? row.lng)
  return {
    ...row,
    name: row.name ?? row.title ?? 'Corridor',
    state: row.state ?? row.region ?? row.admin1 ?? 'South Sudan',
    severity: row.severity ?? 'Watch',
    latitude: Number.isFinite(lat) ? lat : null,
    longitude: Number.isFinite(lng) ? lng : null,
    grid_x: row.grid_x ?? row.fallback_svg_x ?? null,
    grid_y: row.grid_y ?? row.fallback_svg_y ?? null,
    geojson: row.geojson ?? row.geometry ?? null,
    summary: row.summary ?? row.description ?? '',
    source_note: row.source_note ?? row.source ?? '',
  }
}

export async function getFeaturedResearch(limit = 3) {
  const rows = await fetchPublishedResilient('research_items', {
    limit,
    featuredOnly: true,
    orderCandidates: ['published_at', 'created_at'],
  })
  return (rows ?? []).map(normalizeResearchItem)
}

export async function getResearchProgrammes() {
  const rows = await fetchPublishedResilient('research_programmes', {
    preferFeatured: true,
    orderCandidates: ['sort_order', 'published_at', 'created_at'],
    ascending: true,
  })
  return (rows ?? []).map(normalizeResearchItem)
}

export async function getPublications(limit = 24) {
  const rows = await fetchPublishedResilient('publications', {
    limit,
    preferFeatured: true,
    orderCandidates: ['published_at', 'created_at'],
  })
  return (rows ?? []).map(normalizePublication)
}

export async function getFeaturedPublications(limit = 3) {
  const rows = await fetchPublishedResilient('publications', {
    limit,
    featuredOnly: true,
    orderCandidates: ['published_at', 'created_at'],
  })
  return (rows ?? []).map(normalizePublication)
}

export async function getLatestNews(limit = 24) {
  const rows = await fetchPublishedResilient('news_articles', {
    limit,
    preferFeatured: true,
    orderCandidates: ['published_at', 'created_at'],
  })
  return rows ?? []
}

export async function getNewsBySlug(slug) {
  if (!slug) return null
  return fetchPublishedResilient('news_articles', { slug })
}

export async function getObservatoryDatasets(limit = 36) {
  const rows = await fetchPublishedResilient('observatory_datasets', {
    limit,
    preferFeatured: true,
    orderCandidates: ['published_at', 'updated_at', 'created_at'],
  })
  return (rows ?? []).map(normalizeDataset)
}

export async function getFloodHotspots(limit = 36) {
  const rows = await fetchPublishedResilient('flood_hotspots', {
    limit,
    orderCandidates: ['sort_order', 'updated_at', 'created_at'],
    ascending: true,
  })
  return (rows ?? []).map(normalizeHotspot)
}