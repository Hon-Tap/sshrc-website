import { supabase } from './supabase'

export const MEDIA_BUCKETS = {
  news: 'news-media',
  news_articles: 'news-media',
  publications: 'publications-media',
  research: 'research-media',
  research_items: 'research-media',
  interventions: 'interventions-media',
  observatory_datasets: 'interventions-media',
  flood_hotspots: 'interventions-media',
}

function resolveBucket(moduleKey) {
  if (!moduleKey) return null
  return MEDIA_BUCKETS[moduleKey] || MEDIA_BUCKETS[String(moduleKey).toLowerCase()] || null
}

function sanitizeFileName(name = 'upload') {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function createUploadId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().slice(0, 8)
  }
  return Math.random().toString(36).slice(2, 10)
}

export async function uploadMediaFile({
  moduleKey,
  file,
  folder = 'covers',
  upsert = false,
}) {
  const bucket = resolveBucket(moduleKey)
  if (!bucket) {
    throw new Error(`No storage bucket configured for module: ${moduleKey}`)
  }
  if (!file) {
    throw new Error('Please choose a file to upload.')
  }

  const safeName = sanitizeFileName(file.name) || 'upload'
  const cleanFolder = String(folder || 'covers').replace(/^\/+|\/+$/g, '')
  const objectPath = `${cleanFolder}/${Date.now()}-${createUploadId()}-${safeName}`

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(objectPath, file, {
      cacheControl: '3600',
      upsert,
      contentType: file.type || undefined,
    })

  if (uploadError) throw uploadError

  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath)

  return {
    bucket,
    path: objectPath,
    publicUrl: data.publicUrl,
  }
}

export function extractStoragePath(publicUrl, bucket) {
  if (!publicUrl || !bucket) return null
  const marker = `/storage/v1/object/public/${bucket}/`
  const idx = publicUrl.indexOf(marker)
  if (idx === -1) return null
  return decodeURIComponent(publicUrl.slice(idx + marker.length).split('?')[0])
}

export async function removeMediaByUrl(publicUrl, moduleKey) {
  const bucket = resolveBucket(moduleKey)
  const path = extractStoragePath(publicUrl, bucket)
  if (!bucket || !path) return

  const { error } = await supabase.storage.from(bucket).remove([path])
  if (error) throw error
}