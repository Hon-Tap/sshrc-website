
import { supabase } from './supabase'

// ============================================================
// SSHRC PUBLIC CONTENT SERVICE
// Centralised Supabase data access and content normalization
// ============================================================

// ------------------------------------------------------------
// 1. ERROR HANDLING
// ------------------------------------------------------------

function isSchemaCompatibilityError(error) {
  const message = (error?.message || '').toLowerCase()

  return (
    error?.code === '42703' ||
    error?.code === 'PGRST204' ||
    error?.code === 'PGRST200' ||
    message.includes('does not exist') ||
    message.includes('schema cache') ||
    message.includes('column')
  )
}

function isMissingTableError(error) {
  const message = (error?.message || '').toLowerCase()

  return (
    error?.code === '42P01' ||
    error?.code === 'PGRST205' ||
    message.includes('could not find the table') ||
    message.includes('relation') && message.includes('does not exist')
  )
}

function reportContentError(table, error) {
  console.error(`[SSHRC Content Service] ${table}:`, error)
}

// ------------------------------------------------------------
// 2. SHARED DATA UTILITIES
// ------------------------------------------------------------

function toTimestamp(row) {
  const raw =
    row?.published_at ||
    row?.updated_at ||
    row?.created_at ||
    null

  const timestamp = raw ? new Date(raw).getTime() : 0

  return Number.isFinite(timestamp) ? timestamp : 0
}

function sortRows(
  rows,
  {
    preferFeatured = false,
    orderBy = 'published_at',
    ascending = false,
  } = {}
) {
  const list = Array.isArray(rows) ? [...rows] : []

  list.sort((a, b) => {
    if (preferFeatured) {
      const featuredDifference =
        Number(Boolean(b?.is_featured)) -
        Number(Boolean(a?.is_featured))

      if (featuredDifference !== 0) {
        return featuredDifference
      }
    }

    if (orderBy === 'sort_order') {
      const aOrder = Number.isFinite(Number(a?.sort_order))
        ? Number(a.sort_order)
        : 9999

      const bOrder = Number.isFinite(Number(b?.sort_order))
        ? Number(b.sort_order)
        : 9999

      if (aOrder !== bOrder) {
        return ascending
          ? aOrder - bOrder
          : bOrder - aOrder
      }
    }

    const difference = toTimestamp(b) - toTimestamp(a)

    return ascending ? -difference : difference
  })

  return list
}

// ------------------------------------------------------------
// 3. RESILIENT PUBLISHED CONTENT FETCHER
// ------------------------------------------------------------

async function fetchPublishedContent(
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
  const candidates = [
    ...new Set(orderCandidates.filter(Boolean)),
  ]

  let lastError = null

  // Attempt server-side ordering using available columns.
  for (const orderColumn of candidates) {
    let query = supabase
      .from(table)
      .select('*')
      .eq('status', 'published')

    if (slug) {
      query = query.eq('slug', slug).maybeSingle()

      const { data, error } = await query

      if (!error) return data ?? null

      lastError = error

      if (!isSchemaCompatibilityError(error)) {
        throw error
      }

      continue
    }

    if (featuredOnly) {
      query = query.eq('is_featured', true)
    }

    if (preferFeatured) {
      query = query.order('is_featured', {
        ascending: false,
        nullsFirst: false,
      })
    }

    query = query.order(orderColumn, {
      ascending,
      nullsFirst: false,
    })

    if (limit) {
      query = query.limit(limit)
    }

    const { data, error } = await query

    if (!error) {
      return data ?? []
    }

    lastError = error

    if (!isSchemaCompatibilityError(error)) {
      throw error
    }
  }

  // Fallback: retrieve published records without optional ordering.
  let fallbackQuery = supabase
    .from(table)
    .select('*')
    .eq('status', 'published')

  if (slug) {
    const { data, error } = await fallbackQuery
      .eq('slug', slug)
      .maybeSingle()

    if (error) throw error

    return data ?? null
  }

  const { data, error } = await fallbackQuery

  if (error) {
    throw error ?? lastError
  }

  let rows = data ?? []

  if (featuredOnly) {
    rows = rows.filter(row => Boolean(row.is_featured))
  }

  rows = sortRows(rows, {
    preferFeatured,
    orderBy: candidates.includes('sort_order')
      ? 'sort_order'
      : 'published_at',
    ascending,
  })

  return limit ? rows.slice(0, limit) : rows
}

// ------------------------------------------------------------
// 4. CONTENT NORMALIZERS
// ------------------------------------------------------------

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
    summary: row.summary ?? row.abstract ?? row.excerpt ?? '',
    methodology:
      row.methodology ??
      row.methodology_notes ??
      row.ethics_notes ??
      '',
    cover_image_url:
      row.cover_image_url ??
      row.cover_url ??
      '',
    is_featured: Boolean(row.is_featured),
  }
}

function normalizePublication(row) {
  const category =
    row.category ??
    row.pub_type ??
    row.publication_type ??
    row.type ??
    'Policy Brief'

  return {
    ...row,
    category,
    pub_type: row.pub_type ?? category,
    publication_type: row.publication_type ?? category,
    summary:
      row.summary ??
      row.abstract ??
      row.excerpt ??
      '',
    file_url:
      row.file_url ??
      row.pdf_url ??
      '',
    external_url:
      row.external_url ??
      row.doi_url ??
      '',
    cover_image_url:
      row.cover_image_url ??
      row.cover_url ??
      '',
    is_featured: Boolean(row.is_featured),
  }
}

function normalizeNews(row) {
  return {
    ...row,
    title: row.title ?? 'Untitled article',
    slug: row.slug ?? '',
    summary:
      row.summary ??
      row.excerpt ??
      row.description ??
      '',
    cover_image_url:
      row.cover_image_url ??
      row.cover_url ??
      row.image_url ??
      '',
    author: row.author ?? row.author_name ?? 'SSHRC',
    category: row.category ?? row.topic ?? 'Research & Insights',
    is_featured: Boolean(row.is_featured),
  }
}

function normalizeCapacityBuildingProgram(row) {
  return {
    ...row,
    title: row.title ?? row.name ?? 'Capacity Building Programme',
    summary:
      row.summary ??
      row.description ??
      row.excerpt ??
      '',
    category:
      row.category ??
      row.programme_type ??
      'Capacity Building',
    cover_image_url:
      row.cover_image_url ??
      row.cover_url ??
      row.image_url ??
      '',
    status: row.status ?? 'published',
    is_featured: Boolean(row.is_featured),
  }
}

function normalizeDataset(row) {
  const coverage =
    row.geographic_coverage ??
    row.coverage ??
    row.state ??
    row.region ??
    ''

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
    resource_type:
      row.resource_type ??
      row.type ??
      row.format ??
      'Dataset',
    summary:
      row.summary ??
      row.description ??
      '',
    file_url:
      row.file_url ??
      row.dataset_url ??
      '',
    external_url:
      row.external_url ??
      row.source_url ??
      '',
    is_featured: Boolean(row.is_featured),
  }
}

function normalizeHotspot(row) {
  const latitude = Number(row.latitude ?? row.lat)
  const longitude = Number(row.longitude ?? row.lng)

  return {
    ...row,
    name: row.name ?? row.title ?? 'Corridor',
    state: row.state ?? row.region ?? row.admin1 ?? 'South Sudan',
    severity: row.severity ?? 'Watch',
    latitude: Number.isFinite(latitude) ? latitude : null,
    longitude: Number.isFinite(longitude) ? longitude : null,
    grid_x: row.grid_x ?? row.fallback_svg_x ?? null,
    grid_y: row.grid_y ?? row.fallback_svg_y ?? null,
    geojson: row.geojson ?? row.geometry ?? null,
    summary:
      row.summary ??
      row.description ??
      '',
    source_note:
      row.source_note ??
      row.source ??
      '',
  }
}

// ------------------------------------------------------------
// 5. RESEARCH SERVICES
// ------------------------------------------------------------

export async function getFeaturedResearch(limit = 3) {
  const rows = await fetchPublishedContent('research_items', {
    limit,
    featuredOnly: true,
    orderCandidates: ['published_at', 'created_at'],
  })

  return rows.map(normalizeResearchItem)
}

export async function getResearchProgrammes() {
  const rows = await fetchPublishedContent('research_programmes', {
    preferFeatured: true,
    orderCandidates: ['sort_order', 'published_at', 'created_at'],
    ascending: true,
  })

  return rows.map(normalizeResearchItem)
}

// ------------------------------------------------------------
// 6. PUBLICATION SERVICES
// ------------------------------------------------------------

export async function getPublications(limit = 24) {
  const rows = await fetchPublishedContent('publications', {
    limit,
    preferFeatured: true,
    orderCandidates: ['published_at', 'created_at'],
  })

  return rows.map(normalizePublication)
}

export async function getFeaturedPublications(limit = 3) {
  const rows = await fetchPublishedContent('publications', {
    limit,
    featuredOnly: true,
    orderCandidates: ['published_at', 'created_at'],
  })

  return rows.map(normalizePublication)
}

// ------------------------------------------------------------
// 7. NEWS AND INSIGHTS SERVICES
// ------------------------------------------------------------

export async function getLatestNews(limit = 24) {
  const rows = await fetchPublishedContent('news_articles', {
    limit,
    preferFeatured: true,
    orderCandidates: ['published_at', 'created_at'],
  })

  return rows.map(normalizeNews)
}

export async function getPublishedNews(limit = 24) {
  return getLatestNews(limit)
}

export async function listNews() {
  return getLatestNews(100)
}

export async function getNewsBySlug(slug) {
  if (!slug) return null

  const row = await fetchPublishedContent('news_articles', {
    slug,
  })

  return row ? normalizeNews(row) : null
}

// ------------------------------------------------------------
// 8. CAPACITY BUILDING SERVICES
// ------------------------------------------------------------

export async function getCapacityBuildingPrograms(limit = 24) {
  try {
    const rows = await fetchPublishedContent(
      'capacity_building_programs',
      {
        limit,
        preferFeatured: true,
        orderCandidates: [
          'sort_order',
          'published_at',
          'created_at',
        ],
        ascending: true,
      }
    )

    return rows.map(normalizeCapacityBuildingProgram)
  } catch (error) {
    // A missing optional table should not crash the public page.
    if (isMissingTableError(error)) {
      console.warn(
        '[SSHRC] Capacity building table is not available yet.'
      )
      return []
    }

    reportContentError('capacity_building_programs', error)
    throw error
  }
}

// ------------------------------------------------------------
// 9. OBSERVATORY AND DATA SERVICES
// ------------------------------------------------------------

export async function getObservatoryDatasets(limit = 36) {
  const rows = await fetchPublishedContent('observatory_datasets', {
    limit,
    preferFeatured: true,
    orderCandidates: [
      'published_at',
      'updated_at',
      'created_at',
    ],
  })

  return rows.map(normalizeDataset)
}

// ------------------------------------------------------------
// 10. FLOOD HOTSPOT SERVICES
// ------------------------------------------------------------

export async function getFloodHotspots(limit = 36) {
  const rows = await fetchPublishedContent('flood_hotspots', {
    limit,
    orderCandidates: [
      'sort_order',
      'updated_at',
      'created_at',
    ],
    ascending: true,
  })

  return rows.map(normalizeHotspot)
}

// ------------------------------------------------------------
// 11. CENTRAL CONTENT SERVICE EXPORT
// ------------------------------------------------------------

export const contentService = {
  getFeaturedResearch,
  getResearchProgrammes,

  getPublications,
  getFeaturedPublications,

  getLatestNews,
  getPublishedNews,
  listNews,
  getNewsBySlug,

  getCapacityBuildingPrograms,

  getObservatoryDatasets,
  getFloodHotspots,
}

export default contentService
