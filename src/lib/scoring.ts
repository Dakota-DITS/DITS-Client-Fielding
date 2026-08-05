import type { Industry, OpportunitySignal, Prospect } from '../types'

const WEAK_HOST_PATTERNS = [
  'wixsite.com',
  'squarespace.com',
  'weebly.com',
  'wordpress.com',
  'blogspot.com',
  'facebook.com',
  'instagram.com',
  'linktr.ee',
  'godaddysites.com',
  'business.site',
]

export function scoreProspect(input: {
  industry: Industry
  distanceMiles: number
  website?: string
  phone?: string
  email?: string
  name: string
}): Pick<Prospect, 'score' | 'signals' | 'whyFit'> {
  const signals: OpportunitySignal[] = []
  const whyFit: string[] = []
  let score = 35

  const website = input.website?.trim()
  if (!website) {
    score += 28
    signals.push('no_website')
    whyFit.push(
      'No public website — Domain Management and Website Emergency Assistance are natural openers',
    )
  } else if (WEAK_HOST_PATTERNS.some((p) => website.toLowerCase().includes(p))) {
    score += 16
    signals.push('weak_web_presence')
    whyFit.push(
      'Fragile web presence — pitch Domain Management plus 72-hour website emergency cover',
    )
  }

  if (input.industry === 'healthcare' || input.industry === 'financial') {
    score += 18
    signals.push('compliance_heavy')
    whyFit.push(
      'Regulated vertical — strong fit for IT Security Administration, Office 365, and access hygiene',
    )
  }

  if (input.industry === 'manufacturing') {
    score += 16
    signals.push('infrastructure_likely')
    whyFit.push(
      'Ops-heavy site — Server Management, Helpdesk/Field Services, and weekly onsite checks (cameras / conference rooms)',
    )
  }

  if (input.industry === 'nonprofit' || input.industry === 'education') {
    score += 12
    signals.push('mission_fit')
    whyFit.push(
      'Lean team profile — Office 365 admin, D.I.T.S. ticketing, and helpdesk without a full-time IT hire',
    )
  }

  if (input.industry === 'professional') {
    score += 12
    whyFit.push(
      'Knowledge workers — Office 365/Teams admin, helpdesk, and IT Advisory for hardware/software choices',
    )
  }

  if (input.phone) {
    score += 8
    signals.push('reachable')
  }

  if (input.distanceMiles <= 8) {
    score += 10
    signals.push('nearby')
    whyFit.push('Close enough for onsite helpdesk, weekly maintenance, and monthly server checks')
  } else if (input.distanceMiles <= 15) {
    score += 5
    signals.push('nearby')
  } else if (input.distanceMiles > 25) {
    score -= 8
  }

  if (!input.email && !website) {
    score += 4
  }

  // Prefer named businesses over generic amenity labels
  if (input.name.length > 3 && !/^(clinic|office|school|bank)$/i.test(input.name)) {
    score += 4
  }

  return {
    score: Math.max(0, Math.min(100, Math.round(score))),
    signals,
    whyFit: whyFit.slice(0, 3),
  }
}

export function scoreLabel(score: number): { label: string; tone: 'hot' | 'warm' | 'cool' } {
  if (score >= 75) return { label: 'High fit', tone: 'hot' }
  if (score >= 55) return { label: 'Promising', tone: 'warm' }
  return { label: 'Explore', tone: 'cool' }
}
