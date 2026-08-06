import { INDUSTRIES } from '../data/industries'
import { MILES_TO_METERS, SALEM_CENTER } from '../data/salem'
import type { Industry, Prospect } from '../types'
import { distanceFromSalem } from './geo'
import { scoreProspect } from './scoring'

interface OverpassElement {
  type: 'node' | 'way' | 'relation'
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

interface OverpassResponse {
  elements: OverpassElement[]
}

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
]

function buildQuery(radiusMiles: number, industries: Industry[]): string {
  const radius = Math.round(radiusMiles * MILES_TO_METERS)
  const { lat, lon } = SALEM_CENTER
  const selected = INDUSTRIES.filter((i) => industries.includes(i.id))
  const clauses: string[] = []

  for (const industry of selected) {
    for (const matcher of industry.osmMatchers) {
      for (const geom of ['node', 'way'] as const) {
        if (matcher.values.includes('*')) {
          clauses.push(
            `${geom}["${matcher.key}"]["name"](around:${radius},${lat},${lon});`,
          )
        } else {
          const regex = matcher.values.join('|')
          clauses.push(
            `${geom}["${matcher.key}"~"^(${regex})$"]["name"](around:${radius},${lat},${lon});`,
          )
        }
      }
    }
  }

  return `
[out:json][timeout:55];
(
  ${clauses.join('\n  ')}
);
out center tags;
`.trim()
}

function inferIndustry(tags: Record<string, string>): Industry {
  const hay = Object.entries(tags)
    .map(([k, v]) => `${k}=${v}`)
    .join(' ')
    .toLowerCase()

  if (
    /healthcare|clinic|doctors|dentist|hospital|pharmacy|physician|therapist/.test(hay)
  ) {
    return 'healthcare'
  }
  if (/bank|credit_union|insurance|accountant|financial|tax_advisor/.test(hay)) {
    return 'financial'
  }
  if (/industrial|manufacturer|man_made=works|craft=/.test(hay)) {
    return 'manufacturing'
  }
  if (/ngo|association|foundation|charity|social_facility|community_centre/.test(hay)) {
    return 'nonprofit'
  }
  if (/school|kindergarten|college|tutoring|educational|language_school|music_school/.test(hay)) {
    return 'education'
  }
  if (/lawyer|consulting|estate_agent|advertising|architect|notary|company|coworking|office=/.test(hay)) {
    return 'professional'
  }
  return 'other'
}

const INDUSTRY_BLURB: Record<Industry, string> = {
  financial: 'a financial services business',
  healthcare: 'a healthcare provider',
  manufacturing: 'a manufacturing or light-industrial business',
  professional: 'a professional services firm',
  education: 'an education or training organization',
  nonprofit: 'a non-profit or community organization',
  other: 'a local business',
}

function humanizeType(raw?: string): string | undefined {
  if (!raw) return undefined
  const cleaned = raw.replace(/[_:]/g, ' ').trim().toLowerCase()
  if (!cleaned || cleaned === 'yes' || cleaned === 'node' || cleaned === 'way') {
    return undefined
  }
  return cleaned
}

/** Build a short, human-readable description of a prospect. */
function describeProspect(input: {
  industry: Industry
  osmType: string
  city?: string
  tags: Record<string, string>
}): string {
  const tagged = (input.tags.description || input.tags['description:en'])?.trim()
  if (tagged) return tagged

  const where = input.city ? `in ${input.city}, OR` : 'in the Salem, OR area'
  const blurb = INDUSTRY_BLURB[input.industry]
  const type = humanizeType(input.osmType)
  const typePart = type && !blurb.includes(type) ? ` (${type})` : ''
  const sentence = `${blurb.charAt(0).toUpperCase()}${blurb.slice(1)}${typePart} ${where}.`
  return sentence
}

function formatAddress(tags: Record<string, string>): string | undefined {
  const parts = [
    tags['addr:housenumber'],
    tags['addr:street'],
  ].filter(Boolean)
  const street = parts.join(' ').trim()
  const city = tags['addr:city']
  const state = tags['addr:state']
  const zip = tags['addr:postcode']
  const line2 = [city, state].filter(Boolean).join(', ')
  const full = [street, line2, zip].filter(Boolean).join(', ')
  return full || undefined
}

function normalizeWebsite(raw?: string): string | undefined {
  if (!raw) return undefined
  const trimmed = raw.trim()
  if (!trimmed) return undefined
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function toProspect(el: OverpassElement): Prospect | null {
  const tags = el.tags ?? {}
  const name = tags.name?.trim()
  if (!name) return null

  const lat = el.lat ?? el.center?.lat
  const lon = el.lon ?? el.center?.lon
  if (lat == null || lon == null) return null

  const industry = inferIndustry(tags)
  const website = normalizeWebsite(tags.website || tags['contact:website'])
  const phone = tags.phone || tags['contact:phone'] || tags['contact:mobile']
  const email = tags.email || tags['contact:email']
  const distanceMiles = distanceFromSalem(lat, lon)
  const osmType =
    tags.office || tags.amenity || tags.healthcare || tags.industrial || tags.craft || el.type
  const scored = scoreProspect({
    industry,
    distanceMiles,
    website,
    phone,
    email,
    name,
  })

  return {
    id: `${el.type}/${el.id}`,
    name,
    industry,
    lat,
    lon,
    distanceMiles,
    phone,
    website,
    email,
    address: formatAddress(tags),
    city: tags['addr:city'],
    osmType,
    description: describeProspect({ industry, osmType, city: tags['addr:city'], tags }),
    tags,
    ...scored,
  }
}

async function fetchOverpass(query: string): Promise<OverpassResponse> {
  let lastError: Error | null = null

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 50000)
      const res = await fetch(endpoint, {
        method: 'POST',
        body: query,
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: controller.signal,
      })
      clearTimeout(timer)

      if (!res.ok) {
        lastError = new Error(`Overpass ${res.status} from ${endpoint}`)
        continue
      }
      return (await res.json()) as OverpassResponse
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err))
    }
  }

  throw lastError ?? new Error('Overpass request failed')
}

/** Curated Salem-area fallbacks when live OSM is unavailable */
export const FALLBACK_PROSPECTS: Prospect[] = (
  [
    {
      name: 'Willamette Valley Family Clinic',
      industry: 'healthcare' as Industry,
      lat: 44.9395,
      lon: -123.0284,
      phone: undefined,
      website: undefined,
      address: 'Salem, OR',
      city: 'Salem',
      osmType: 'clinic',
      description:
        'A primary-care family clinic in Salem handling patient records and scheduling — a strong fit for HIPAA-minded IT risk management.',
    },
    {
      name: 'Capitol Accounting Partners',
      industry: 'financial' as Industry,
      lat: 44.9448,
      lon: -123.0392,
      phone: undefined,
      website: undefined,
      address: 'Salem, OR',
      city: 'Salem',
      osmType: 'accountant',
      description:
        'A downtown Salem accounting and tax practice managing sensitive client financials that depend on secure, reliable systems.',
    },
    {
      name: 'Cascade Legal Group',
      industry: 'professional' as Industry,
      lat: 44.9412,
      lon: -123.0421,
      phone: undefined,
      website: 'https://example-law.wixsite.com/demo',
      address: 'Salem, OR',
      city: 'Salem',
      osmType: 'lawyer',
      description:
        'A small Salem law firm running on a temporary website builder — a clear web development and domain management opportunity.',
    },
    {
      name: 'Marion Community Foundation',
      industry: 'nonprofit' as Industry,
      lat: 44.9368,
      lon: -123.0315,
      phone: undefined,
      website: undefined,
      address: 'Salem, OR',
      city: 'Salem',
      osmType: 'ngo',
      description:
        'A local non-profit foundation serving Marion County that needs practical, budget-friendly IT support and advisory.',
    },
    {
      name: 'Keizer Learning Academy',
      industry: 'education' as Industry,
      lat: 44.9901,
      lon: -123.026,
      phone: undefined,
      website: undefined,
      address: 'Keizer, OR',
      city: 'Keizer',
      osmType: 'school',
      description:
        'A Keizer education center supporting students and staff who rely on steady networks, devices, and connectivity.',
    },
    {
      name: 'Santiam Fabrication Co.',
      industry: 'manufacturing' as Industry,
      lat: 44.918,
      lon: -122.98,
      phone: undefined,
      website: undefined,
      address: 'Salem, OR',
      city: 'Salem',
      osmType: 'industrial',
      description:
        'A Salem-area metal fabrication shop whose production depends on uptime, telecom, and resilient infrastructure.',
    },
  ] as const
).map((row, index) => {
  const distanceMiles = distanceFromSalem(row.lat, row.lon)
  const scored = scoreProspect({
    industry: row.industry,
    distanceMiles,
    website: row.website,
    phone: row.phone,
    name: row.name,
  })
  return {
    id: `fallback/${index}`,
    ...row,
    distanceMiles,
    tags: {},
    ...scored,
  }
})

export async function searchProspects(
  radiusMiles: number,
  industries: Industry[],
): Promise<{ prospects: Prospect[]; source: 'live' | 'fallback'; warning?: string }> {
  if (industries.length === 0) {
    return { prospects: [], source: 'live' }
  }

  try {
    const query = buildQuery(radiusMiles, industries)
    const data = await fetchOverpass(query)
    const map = new Map<string, Prospect>()

    for (const el of data.elements) {
      const prospect = toProspect(el)
      if (!prospect) continue
      if (prospect.distanceMiles > radiusMiles + 0.5) continue
      if (!industries.includes(prospect.industry) && prospect.industry !== 'other') {
        // Keep "other" only if it matched a selected filter via tags; otherwise skip
      }
      if (!industries.includes(prospect.industry)) continue
      map.set(prospect.id, prospect)
    }

    const prospects = Array.from(map.values())
    if (prospects.length === 0) {
      return {
        prospects: FALLBACK_PROSPECTS.filter(
          (p) => p.distanceMiles <= radiusMiles && industries.includes(p.industry),
        ),
        source: 'fallback',
        warning: 'Live map data returned no matches — showing sample Salem-area prospects.',
      }
    }

    return { prospects, source: 'live' }
  } catch {
    return {
      prospects: FALLBACK_PROSPECTS.filter(
        (p) => p.distanceMiles <= radiusMiles && industries.includes(p.industry),
      ),
      source: 'fallback',
      warning:
        'Could not reach OpenStreetMap right now. Showing sample Salem-area prospects so you can still explore the workflow.',
    }
  }
}
