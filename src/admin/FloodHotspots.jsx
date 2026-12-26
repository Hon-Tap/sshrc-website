import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import {
  MEDIA_BUCKETS,
  removeMediaByUrl,
  uploadMediaFile,
} from '../services/mediaStorage'
import { supabase } from '../services/supabase'

const EMPTY_FORM = {
  name: '',
  slug: '',
  state: 'Unity State',
  severity: 'Critical Watch',
  latitude: '9.2333',
  longitude: '29.8333',
  grid_x: '52',
  grid_y: '42',
  geojson_text: '',
  geojson_file_url: '',
  summary: '',
  source_note: 'Published via SSHRC Dashboard',
  status: 'draft',
  sort_order: '0',
}

const SEVERITY_OPTIONS = ['Critical Watch', 'High Exposure', 'Elevated', 'Watch']

function toSlug(value = '') {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

function formatDisplayDate(value) {
  if (!value) return 'Unscheduled'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return 'Unscheduled'
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function FloodHotspotsAdmin() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [originalGeojsonUrl, setOriginalGeojsonUrl] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [feedback, setFeedback] = useState(null)

  async function loadHotspots() {
    setLoading(true)
    const { data, error } = await supabase
      .from('flood_hotspots')
      .select(
        'id, slug, name, state, severity, latitude, longitude, grid_x, grid_y, geojson, geojson_file_url, summary, source_note, status, sort_order, updated_at'
      )
      .order('sort_order', { ascending: true })
      .order('updated_at', { ascending: false })

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setRows(data ?? [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadHotspots()
  }, [])

  function handleFieldChange(e) {
    const { name, value } = e.target
    setForm((prev) => {
      const next = { ...prev, [name]: value }
      if (name === 'name' && !slugTouched) {
        next.slug = toSlug(value)
      }
      return next
    })
    if (name === 'slug') setSlugTouched(true)
  }

  async function handleGeojsonUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setFeedback(null)

    try {
      const rawText = await file.text()
      JSON.parse(rawText)

      const { publicUrl } = await uploadMediaFile({
        moduleKey: 'flood_hotspots',
        file,
        folder: 'hotspots',
      })

      setForm((prev) => ({
        ...prev,
        geojson_text: JSON.stringify(JSON.parse(rawText), null, 2),
        geojson_file_url: publicUrl,
      }))
      setFeedback({
        type: 'success',
        message: `Uploaded GeoJSON to ${MEDIA_BUCKETS.flood_hotspots}. Save or update to persist.`,
      })
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Could not parse or upload GeoJSON file.',
      })
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  function startCreate() {
    setEditingId(null)
    setOriginalGeojsonUrl('')
    setSlugTouched(false)
    setForm(EMPTY_FORM)
    setFeedback(null)
  }

  function startEdit(row) {
    setEditingId(row.id)
    setOriginalGeojsonUrl(row.geojson_file_url || '')
    setSlugTouched(true)
    setForm({
      name: row.name || '',
      slug: row.slug || '',
      state: row.state || 'South Sudan',
      severity: row.severity || 'Watch',
      latitude: row.latitude ?? '',
      longitude: row.longitude ?? '',
      grid_x: row.grid_x ?? '',
      grid_y: row.grid_y ?? '',
      geojson_text: row.geojson ? JSON.stringify(row.geojson, null, 2) : '',
      geojson_file_url: row.geojson_file_url || '',
      summary: row.summary || '',
      source_note: row.source_note || 'Published via SSHRC Dashboard',
      status: row.status || 'draft',
      sort_order: row.sort_order ?? 0,
    })
    setFeedback(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setFeedback(null)

    const lat = Number(form.latitude)
    const lng = Number(form.longitude)
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setFeedback({
        type: 'error',
        message: 'Latitude and longitude must be valid numbers.',
      })
      setSaving(false)
      return
    }

    let parsedGeojson = null
    if (form.geojson_text.trim()) {
      try {
        parsedGeojson = JSON.parse(form.geojson_text.trim())
      } catch {
        setFeedback({
          type: 'error',
          message: 'GeoJSON must be valid JSON (or leave it blank).',
        })
        setSaving(false)
        return
      }
    }

    const gridX =
      form.grid_x === '' || form.grid_x === null ? null : Number(form.grid_x)
    const gridY =
      form.grid_y === '' || form.grid_y === null ? null : Number(form.grid_y)
    const sortOrder = Number.isNaN(Number(form.sort_order))
      ? 0
      : Number(form.sort_order)
    const nextGeojsonUrl = form.geojson_file_url.trim() || null

    const payload = {
      name: form.name.trim(),
      slug: toSlug(form.slug || form.name),
      state: form.state.trim() || 'South Sudan',
      severity: form.severity.trim() || 'Watch',
      latitude: lat,
      longitude: lng,
      grid_x: Number.isNaN(gridX) ? null : gridX,
      grid_y: Number.isNaN(gridY) ? null : gridY,
      geojson: parsedGeojson,
      geojson_file_url: nextGeojsonUrl,
      summary: form.summary.trim(),
      source_note: form.source_note.trim() || 'Published via SSHRC Dashboard',
      status: form.status,
      sort_order: sortOrder,
      updated_at: new Date().toISOString(),
    }

    const query = editingId
      ? supabase.from('flood_hotspots').update(payload).eq('id', editingId)
      : supabase.from('flood_hotspots').insert(payload)

    const { error } = await query

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      if (
        editingId &&
        originalGeojsonUrl &&
        originalGeojsonUrl !== nextGeojsonUrl
      ) {
        try {
          await removeMediaByUrl(originalGeojsonUrl, 'flood_hotspots')
        } catch {
          // Ignore storage cleanup errors so the DB save remains authoritative
        }
      }

      setFeedback({
        type: 'success',
        message: editingId ? 'Hotspot updated.' : 'Hotspot saved.',
      })
      startCreate()
      await loadHotspots()
    }
    setSaving(false)
  }

  async function handleToggleStatus(row) {
    const nextStatus = row.status === 'published' ? 'draft' : 'published'
    const { error } = await supabase
      .from('flood_hotspots')
      .update({ status: nextStatus, updated_at: new Date().toISOString() })
      .eq('id', row.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      setFeedback({ type: 'success', message: `Marked as ${nextStatus}.` })
      await loadHotspots()
    }
  }

  async function handleDelete(row) {
    const confirmed = window.confirm(`Delete hotspot "${row.name}"?`)
    if (!confirmed) return

    const { error } = await supabase
      .from('flood_hotspots')
      .delete()
      .eq('id', row.id)

    if (error) {
      setFeedback({ type: 'error', message: error.message })
    } else {
      if (row.geojson_file_url) {
        try {
          await removeMediaByUrl(row.geojson_file_url, 'flood_hotspots')
        } catch {
          // Ignore storage cleanup errors
        }
      }
      if (editingId === row.id) startCreate()
      setFeedback({ type: 'success', message: 'Hotspot deleted.' })
      await loadHotspots()
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((r) =>
      [r.name, r.slug, r.state, r.severity, r.status]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    )
  }, [rows, search])

  const inputClass =
    'mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#073858] outline-none transition focus:border-[#07558B]'

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#07558B]">
            flood_hotspots · {MEDIA_BUCKETS.flood_hotspots}
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-bold text-[#073858]">
            Flood Hotspots &amp; Coordinates
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/observatory"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#073858] hover:bg-slate-50"
          >
            View Observatory ↗
          </Link>
          {editingId && (
            <button
              type="button"
              onClick={startCreate}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#073858] hover:bg-slate-50"
            >
              + Cancel edit
            </button>
          )}
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-[#16804A]/30 bg-[#16804A]/10 text-[#0F5A34]'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
      >
        <h2 className="font-editorial text-xl font-bold text-[#073858]">
          {editingId ? 'Edit corridor' : 'Add corridor'}
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Corridor name *
            </label>
            <input
              name="name"
              type="text"
              required
              value={form.name}
              onChange={handleFieldChange}
              placeholder="Rubkona & Bentiu Corridor"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Slug *
            </label>
            <input
              name="slug"
              type="text"
              required
              value={form.slug}
              onChange={handleFieldChange}
              placeholder="rubkona-bentiu-corridor"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              State / Region *
            </label>
            <input
              name="state"
              type="text"
              required
              value={form.state}
              onChange={handleFieldChange}
              placeholder="Unity State"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Severity *
            </label>
            <select
              name="severity"
              value={form.severity}
              onChange={handleFieldChange}
              className={inputClass}
            >
              {SEVERITY_OPTIONS.map((sev) => (
                <option key={sev} value={sev}>
                  {sev}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Status
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleFieldChange}
              className={inputClass}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Sort order
            </label>
            <input
              name="sort_order"
              type="number"
              value={form.sort_order}
              onChange={handleFieldChange}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Latitude *
            </label>
            <input
              name="latitude"
              type="number"
              step="any"
              required
              value={form.latitude}
              onChange={handleFieldChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Longitude *
            </label>
            <input
              name="longitude"
              type="number"
              step="any"
              required
              value={form.longitude}
              onChange={handleFieldChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Fallback SVG X (0–100)
            </label>
            <input
              name="grid_x"
              type="number"
              step="any"
              min="0"
              max="100"
              value={form.grid_x}
              onChange={handleFieldChange}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Fallback SVG Y (0–100)
            </label>
            <input
              name="grid_y"
              type="number"
              step="any"
              min="0"
              max="100"
              value={form.grid_y}
              onChange={handleFieldChange}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#073858]">
            Summary *
          </label>
          <textarea
            name="summary"
            rows={3}
            required
            value={form.summary}
            onChange={handleFieldChange}
            placeholder="Recurring seasonal inundation affecting displacement sites, embankments, and road access."
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#073858]">
              Source note
            </label>
            <input
              name="source_note"
              type="text"
              value={form.source_note}
              onChange={handleFieldChange}
              className={inputClass}
            />
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#073858]">
                GeoJSON (Polygon / MultiPolygon)
              </label>
              <label className="inline-flex cursor-pointer items-center rounded-lg border border-[#07558B]/30 bg-white px-3 py-1.5 text-[11px] font-bold text-[#07558B] hover:bg-[#F4F8FB]">
                {uploading ? 'Uploading…' : 'Upload .geojson'}
                <input
                  type="file"
                  accept=".geojson,.json,application/geo+json,application/json"
                  disabled={uploading}
                  onChange={handleGeojsonUpload}
                  className="sr-only"
                />
              </label>
            </div>
            <textarea
              name="geojson_text"
              rows={3}
              value={form.geojson_text}
              onChange={handleFieldChange}
              placeholder='{"type":"Polygon","coordinates":[[[29.7,9.1],[30.0,9.1],[30.0,9.4],[29.7,9.4],[29.7,9.1]]]}'
              className={`${inputClass} font-mono text-xs`}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-xl bg-[#073858] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#07558B] disabled:opacity-60"
          >
            {saving
              ? 'Saving…'
              : editingId
                ? 'Update corridor'
                : 'Save corridor'}
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-editorial text-xl font-bold text-[#073858]">
            Corridors ({filtered.length})
          </h2>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by corridor, state, or severity…"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-[#073858] outline-none focus:border-[#07558B] sm:w-64"
          />
        </div>

        {loading ? (
          <div className="mt-4 space-y-2.5">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-14 animate-pulse rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No corridors yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {filtered.map((row) => (
              <div
                key={row.id}
                className="flex flex-col gap-3 py-3.5 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#073858]">
                      {row.name}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${
                        row.status === 'published'
                          ? 'bg-[#16804A]/15 text-[#16804A]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {row.status}
                    </span>
                    <span className="rounded-full bg-[#07558B]/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#07558B]">
                      {row.severity}
                    </span>
                  </div>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    {row.state} · {Number(row.latitude).toFixed(4)}° N,{' '}
                    {Number(row.longitude).toFixed(4)}° E ·{' '}
                    {row.geojson ? 'GeoJSON attached' : 'Fallback marker'} ·{' '}
                    {formatDisplayDate(row.updated_at)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(row)}
                    className="rounded-lg border border-[#07558B]/25 px-3 py-1.5 text-xs font-semibold text-[#07558B] hover:bg-[#F4F8FB]"
                  >
                    {row.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(row)}
                    className="rounded-lg bg-[#073858] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#07558B]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(row)}
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

export default FloodHotspotsAdmin