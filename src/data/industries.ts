import type { Industry, OpportunitySignal } from '../types'

export interface IndustryMeta {
  id: Industry
  label: string
  description: string
  /** OpenStreetMap tag filters used in Overpass queries */
  osmMatchers: Array<{ key: string; values: string[] }>
}

export const INDUSTRIES: IndustryMeta[] = [
  {
    id: 'financial',
    label: 'Financial Services',
    description: 'Banks, insurance, accounting, advisors',
    osmMatchers: [
      { key: 'office', values: ['financial', 'insurance', 'accountant', 'tax_advisor', 'financial_advisor'] },
      { key: 'amenity', values: ['bank', 'credit_union'] },
      { key: 'shop', values: ['money_lender'] },
    ],
  },
  {
    id: 'healthcare',
    label: 'Healthcare',
    description: 'Clinics, dental, therapy, medical offices',
    osmMatchers: [
      { key: 'amenity', values: ['clinic', 'doctors', 'dentist', 'hospital', 'pharmacy'] },
      {
        key: 'healthcare',
        values: ['doctor', 'dentist', 'clinic', 'centre', 'physiotherapist', 'psychotherapist', 'laboratory'],
      },
      { key: 'office', values: ['physician', 'therapist'] },
    ],
  },
  {
    id: 'manufacturing',
    label: 'Manufacturing',
    description: 'Light industry, fabrication, production',
    osmMatchers: [
      { key: 'industrial', values: ['factory', 'warehouse', 'oil'] },
      { key: 'man_made', values: ['works'] },
      { key: 'craft', values: ['metal_construction', 'carpenter', 'electronics_repair', 'painter'] },
      { key: 'office', values: ['manufacturer'] },
    ],
  },
  {
    id: 'professional',
    label: 'Professional Services',
    description: 'Law, consulting, real estate, agencies',
    osmMatchers: [
      {
        key: 'office',
        values: [
          'lawyer',
          'company',
          'consulting',
          'estate_agent',
          'advertising_agency',
          'architect',
          'notary',
          'it',
          'coworking',
        ],
      },
      { key: 'amenity', values: ['coworking_space'] },
    ],
  },
  {
    id: 'education',
    label: 'Education',
    description: 'Schools, tutoring, training centers',
    osmMatchers: [
      { key: 'amenity', values: ['school', 'kindergarten', 'college', 'language_school', 'music_school'] },
      { key: 'office', values: ['educational_institution', 'tutoring'] },
    ],
  },
  {
    id: 'nonprofit',
    label: 'Non-Profits',
    description: 'Community orgs, charities, associations',
    osmMatchers: [
      { key: 'office', values: ['ngo', 'association', 'foundation', 'charity'] },
      { key: 'amenity', values: ['social_facility', 'community_centre'] },
    ],
  },
]

export const SIGNAL_LABELS: Record<OpportunitySignal, string> = {
  no_website: 'Domain / web emergency fit',
  weak_web_presence: 'Domain / web emergency fit',
  compliance_heavy: 'Security + M365 fit',
  infrastructure_likely: 'Server + onsite fit',
  reachable: 'Phone on file',
  mission_fit: 'Helpdesk / ticketing fit',
  nearby: 'Onsite service range',
}

export const ALL_INDUSTRY_IDS = INDUSTRIES.map((i) => i.id)
