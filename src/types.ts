export type Industry =
  | 'financial'
  | 'healthcare'
  | 'manufacturing'
  | 'professional'
  | 'education'
  | 'nonprofit'
  | 'other'

export type OpportunitySignal =
  | 'no_website'
  | 'weak_web_presence'
  | 'compliance_heavy'
  | 'infrastructure_likely'
  | 'reachable'
  | 'mission_fit'
  | 'nearby'

export interface Prospect {
  id: string
  name: string
  industry: Industry
  lat: number
  lon: number
  distanceMiles: number
  phone?: string
  website?: string
  email?: string
  address?: string
  city?: string
  osmType: string
  description: string
  tags: Record<string, string>
  score: number
  signals: OpportunitySignal[]
  whyFit: string[]
}

export interface SearchParams {
  radiusMiles: number
  industries: Industry[]
  minScore: number
  query: string
  sortBy: 'score' | 'distance' | 'name'
}
