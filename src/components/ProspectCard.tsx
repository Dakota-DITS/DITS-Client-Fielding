import { INDUSTRIES, SIGNAL_LABELS } from '../data/industries'
import { formatDistance } from '../lib/geo'
import { scoreLabel } from '../lib/scoring'
import type { Prospect } from '../types'

interface ProspectCardProps {
  prospect: Prospect
  selected: boolean
  saved: boolean
  onSelect: () => void
  onToggleSave: () => void
}

export function ProspectCard({
  prospect,
  selected,
  saved,
  onSelect,
  onToggleSave,
}: ProspectCardProps) {
  const industry = INDUSTRIES.find((i) => i.id === prospect.industry)
  const fit = scoreLabel(prospect.score)
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${prospect.name} ${prospect.address ?? 'Salem OR'}`,
  )}`

  return (
    <article
      className={`prospect-card ${selected ? 'is-selected' : ''} tone-${fit.tone}`}
      onClick={onSelect}
    >
      <header className="prospect-card__head">
        <div>
          <p className="prospect-card__industry">{industry?.label ?? 'Other'}</p>
          <h3>{prospect.name}</h3>
        </div>
        <div className={`score-pill tone-${fit.tone}`} title={fit.label}>
          <span className="score-pill__value">{prospect.score}</span>
          <span className="score-pill__label">{fit.label}</span>
        </div>
      </header>

      <p className="prospect-card__meta">
        {formatDistance(prospect.distanceMiles)}
        {prospect.city ? ` · ${prospect.city}` : ' · Salem area'}
        {prospect.address ? ` · ${prospect.address}` : ''}
      </p>

      <p className="prospect-card__desc">{prospect.description}</p>

      <ul className="signal-list">
        {prospect.signals.slice(0, 4).map((signal) => (
          <li key={signal}>{SIGNAL_LABELS[signal]}</li>
        ))}
      </ul>

      {prospect.whyFit[0] && (
        <p className="prospect-card__why">{prospect.whyFit[0]}</p>
      )}

      <footer className="prospect-card__actions" onClick={(e) => e.stopPropagation()}>
        {prospect.phone && (
          <a className="btn btn-ghost" href={`tel:${prospect.phone}`}>
            Call
          </a>
        )}
        {prospect.website ? (
          <a
            className="btn btn-ghost"
            href={prospect.website}
            target="_blank"
            rel="noreferrer"
          >
            Website
          </a>
        ) : (
          <span className="btn btn-ghost is-muted">No website</span>
        )}
        <a className="btn btn-ghost" href={mapsUrl} target="_blank" rel="noreferrer">
          Map
        </a>
        <button
          type="button"
          className={`btn ${saved ? 'btn-secondary' : 'btn-primary'}`}
          onClick={onToggleSave}
        >
          {saved ? 'Saved' : 'Save'}
        </button>
      </footer>
    </article>
  )
}
