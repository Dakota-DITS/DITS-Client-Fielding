import { useEffect, useMemo, useState, useTransition } from 'react'
import { ProspectCard } from './components/ProspectCard'
import { ProspectMap } from './components/ProspectMap'
import { ALL_INDUSTRY_IDS, INDUSTRIES } from './data/industries'
import ditsLogo from './assets/dits-logo.png'
import ditsLogoLockup from './assets/dits-logo-lockup.png'
import { ACTIVE_SERVICES } from './data/services'
import { searchProspects } from './lib/overpass'
import {
  downloadCsv,
  exportProspectsCsv,
  loadSavedIds,
  persistSavedIds,
} from './lib/storage'
import type { Industry, Prospect, SearchParams } from './types'
import './App.css'

const DEFAULT_PARAMS: SearchParams = {
  radiusMiles: 15,
  industries: ALL_INDUSTRY_IDS,
  minScore: 40,
  query: '',
  sortBy: 'score',
}

function App() {
  const [params, setParams] = useState<SearchParams>(DEFAULT_PARAMS)
  const [prospects, setProspects] = useState<Prospect[]>([])
  const [source, setSource] = useState<'live' | 'fallback' | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedIds())
  const [showSavedOnly, setShowSavedOnly] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [hasSearched, setHasSearched] = useState(false)

  useEffect(() => {
    persistSavedIds(savedIds)
  }, [savedIds])

  const runSearch = async (next = params) => {
    setLoading(true)
    setError(null)
    setWarning(null)
    setHasSearched(true)
    try {
      const result = await searchProspects(next.radiusMiles, next.industries)
      startTransition(() => {
        setProspects(result.prospects)
        setSource(result.source)
        setWarning(result.warning ?? null)
        setSelectedId(result.prospects[0]?.id ?? null)
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
      setProspects([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void runSearch()
    // Initial field scan on load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(() => {
    const q = params.query.trim().toLowerCase()
    let list = prospects.filter((p) => p.score >= params.minScore)

    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.city?.toLowerCase().includes(q) ||
          p.address?.toLowerCase().includes(q) ||
          p.industry.includes(q),
      )
    }

    if (showSavedOnly) {
      list = list.filter((p) => savedIds.includes(p.id))
    }

    const sorted = [...list]
    sorted.sort((a, b) => {
      if (params.sortBy === 'distance') return a.distanceMiles - b.distanceMiles
      if (params.sortBy === 'name') return a.name.localeCompare(b.name)
      return b.score - a.score
    })
    return sorted
  }, [prospects, params, showSavedOnly, savedIds])

  const toggleIndustry = (id: Industry) => {
    setParams((prev) => {
      const exists = prev.industries.includes(id)
      const industries = exists
        ? prev.industries.filter((i) => i !== id)
        : [...prev.industries, id]
      return { ...prev, industries }
    })
  }

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const handleExport = () => {
    const rows = filtered.filter((p) => savedIds.includes(p.id))
    const payload = rows.length > 0 ? rows : filtered
    downloadCsv(
      `dits-salem-prospects-${new Date().toISOString().slice(0, 10)}.csv`,
      exportProspectsCsv(payload),
    )
  }

  const selected = filtered.find((p) => p.id === selectedId) ?? filtered[0]

  return (
    <div className="app-shell">
      <div className="atmosphere" aria-hidden="true" />

      <header className="site-header">
        <a
          className="brand-lockup"
          href="https://dewolfeitservices.com"
          target="_blank"
          rel="noreferrer"
        >
          <img
            src={ditsLogoLockup}
            alt="DEWOLFE IT SERVICES"
            className="brand-logo"
          />
          <span className="brand-product">Client Fielding</span>
        </a>
        <nav className="header-links">
          <a href="https://dewolfeitservices.com" target="_blank" rel="noreferrer">
            Company site
          </a>
          <a href="https://get.helpdit.com" target="_blank" rel="noreferrer">
            Client Connect
          </a>
        </nav>
      </header>

      <main>
        <section className="hero" aria-label="DEWOLFE IT SERVICES Client Fielding">
          <div className="hero__content">
            <p className="eyebrow">Client Fielding · Salem, Oregon</p>
            <h1 className="hero__brand">
              <img
                src={ditsLogo}
                alt="DEWOLFE IT SERVICES"
                className="hero__logo"
              />
            </h1>
            <p className="hero__lede">
              Find Salem-area SMBs that need managed IT like you deliver today — Office 365,
              servers, security, helpdesk/field work, ticketing, and weekly onsite checks.
            </p>
            <div className="hero__cta">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => void runSearch()}
                disabled={loading || params.industries.length === 0}
              >
                {loading ? 'Scanning area…' : 'Scan Salem area'}
              </button>
              <button type="button" className="btn btn-secondary btn-lg" onClick={handleExport}>
                Export CSV
              </button>
            </div>
          </div>
        </section>

        <section className="controls" aria-label="Search filters">
          <div className="control-block">
            <label htmlFor="radius">Radius</label>
            <div className="radius-row">
              <input
                id="radius"
                type="range"
                min={5}
                max={35}
                step={1}
                value={params.radiusMiles}
                onChange={(e) =>
                  setParams((p) => ({ ...p, radiusMiles: Number(e.target.value) }))
                }
              />
              <span>{params.radiusMiles} miles</span>
            </div>
          </div>

          <div className="control-block">
            <label htmlFor="minScore">Min fit score</label>
            <div className="radius-row">
              <input
                id="minScore"
                type="range"
                min={0}
                max={90}
                step={5}
                value={params.minScore}
                onChange={(e) =>
                  setParams((p) => ({ ...p, minScore: Number(e.target.value) }))
                }
              />
              <span>{params.minScore}+</span>
            </div>
          </div>

          <div className="control-block">
            <label htmlFor="query">Filter results</label>
            <input
              id="query"
              className="text-input"
              placeholder="Name, city, or keyword"
              value={params.query}
              onChange={(e) => setParams((p) => ({ ...p, query: e.target.value }))}
            />
          </div>

          <div className="control-block">
            <label htmlFor="sortBy">Sort by</label>
            <select
              id="sortBy"
              className="text-input"
              value={params.sortBy}
              onChange={(e) =>
                setParams((p) => ({
                  ...p,
                  sortBy: e.target.value as SearchParams['sortBy'],
                }))
              }
            >
              <option value="score">Fit score</option>
              <option value="distance">Distance</option>
              <option value="name">Name</option>
            </select>
          </div>
        </section>

        <section className="industries" aria-label="Target industries">
          <div className="section-heading">
            <h2>Industries we serve</h2>
            <p>Toggle the verticals DEWOLFE specializes in to focus the field scan.</p>
          </div>
          <div className="industry-grid">
            {INDUSTRIES.map((industry) => {
              const active = params.industries.includes(industry.id)
              return (
                <button
                  key={industry.id}
                  type="button"
                  className={`industry-chip ${active ? 'is-active' : ''}`}
                  onClick={() => toggleIndustry(industry.id)}
                  aria-pressed={active}
                >
                  <span>{industry.label}</span>
                  <small>{industry.description}</small>
                </button>
              )
            })}
          </div>
          <div className="industry-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => void runSearch()}
              disabled={loading || params.industries.length === 0}
            >
              Apply filters &amp; rescan
            </button>
            <button
              type="button"
              className={`btn ${showSavedOnly ? 'btn-secondary' : 'btn-ghost'}`}
              onClick={() => setShowSavedOnly((v) => !v)}
            >
              {showSavedOnly ? 'Showing saved' : `Saved (${savedIds.length})`}
            </button>
          </div>
        </section>

        <section className="results" aria-live="polite">
          <div className="results__toolbar">
            <div>
              <h2>Prospects near Salem</h2>
              <p>
                {loading || isPending
                  ? 'Gathering local businesses…'
                  : `${filtered.length} shown`}
                {source === 'live' && ' · Live OpenStreetMap data'}
                {source === 'fallback' && ' · Sample data'}
              </p>
            </div>
          </div>

          {warning && <p className="banner banner-warn">{warning}</p>}
          {error && <p className="banner banner-error">{error}</p>}

          <div className="results__layout">
            <div className="results__list">
              {!loading && hasSearched && filtered.length === 0 && (
                <div className="empty-state">
                  <h3>No prospects match these filters</h3>
                  <p>Widen the radius, lower the min score, or enable more industries.</p>
                </div>
              )}
              {filtered.map((prospect) => (
                <ProspectCard
                  key={prospect.id}
                  prospect={prospect}
                  selected={selected?.id === prospect.id}
                  saved={savedIds.includes(prospect.id)}
                  onSelect={() => setSelectedId(prospect.id)}
                  onToggleSave={() => toggleSave(prospect.id)}
                />
              ))}
            </div>

            <aside className="results__map-panel">
              <ProspectMap
                prospects={filtered.slice(0, 120)}
                radiusMiles={params.radiusMiles}
                selectedId={selected?.id}
                onSelect={setSelectedId}
              />
              {selected && (
                <div className="selected-detail">
                  <h3>{selected.name}</h3>
                  <ul>
                    {selected.whyFit.map((reason) => (
                      <li key={reason}>{reason}</li>
                    ))}
                  </ul>
                  <p className="selected-detail__hint">
                    Pitch angle: lead with Office 365 + helpdesk/ticketing for day-to-day
                    reliability, then layer security, servers, and weekly onsite maintenance
                    where the site has cameras, conference rooms, or on-prem gear.
                  </p>
                </div>
              )}
            </aside>
          </div>
        </section>

        <section className="solutions">
          <div className="section-heading">
            <h2>Active services to pitch</h2>
            <p>
              Scope matches what DEWOLFE actively delivers under managed-service agreements —
              not a generic MSP menu.
            </p>
          </div>
          <div className="solutions-grid">
            {ACTIVE_SERVICES.map((service) => (
              <article key={service.id}>
                <h3>{service.title}</h3>
                <p>{service.summary}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()} DEWOLFE IT SERVICES LLC · Client Fielding tool for
          Salem-area outreach
        </p>
        <p>
          Business locations sourced from OpenStreetMap contributors. Always verify contact
          details before outreach.
        </p>
      </footer>
    </div>
  )
}

export default App
