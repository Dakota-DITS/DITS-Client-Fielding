/** Active managed-services scope offered by DEWOLFE IT SERVICES (per client SOW). */
export interface ActiveService {
  id: string
  title: string
  summary: string
  bullets: string[]
}

export const ACTIVE_SERVICES: ActiveService[] = [
  {
    id: 'o365',
    title: 'Office 365 Administration',
    summary: 'Exchange, licenses, Teams, and professional M365 setup & support.',
    bullets: [
      'Exchange (Outlook) account & mailbox management',
      'License management',
      'Teams administration',
      'Professional Office 365 setup & support',
    ],
  },
  {
    id: 'domain',
    title: 'Domain Management',
    summary: 'Registration, setup, email/web DNS, and domain privacy.',
    bullets: [
      'Domain registration',
      'Domain setup & maintenance',
      'Configuration for website & email',
      'Domain register privacy',
    ],
  },
  {
    id: 'advisory',
    title: 'IT Advisory',
    summary: 'Hardware, software, and security research with clear recommendations.',
    bullets: [
      'Hardware research and advisement',
      'Software research and advisement',
      'IT security research and advisement',
    ],
  },
  {
    id: 'web-emergency',
    title: 'Website Emergency Assistance',
    summary: 'Break/fix coverage for broken links, page issues, and non-vendor downtime.',
    bullets: ['Emergency break/fix with a 72-hour SLA'],
  },
  {
    id: 'servers',
    title: 'Server Management',
    summary: 'Setup, updates, backups, disaster recovery, and monthly onsite checks.',
    bullets: [
      'Setup, configuration, and ongoing maintenance',
      'Updates, backups, and disaster recovery planning',
      'Monthly onsite performance verification',
    ],
  },
  {
    id: 'security',
    title: 'IT Security Administration',
    summary: 'Firewalls, endpoint protection, vulnerability reviews, and access hygiene.',
    bullets: [
      'Ubiquiti firewalls, IDS, and endpoint protection',
      'Vulnerability assessments and security advisement',
      'Mitigation of overly broad access permissions',
      'Domain privacy for compliance and data protection',
    ],
  },
  {
    id: 'ticketing',
    title: 'D.I.T.S. Ticketing Portal',
    summary: 'Custom ticketing with prioritized responses, reporting, and helpdesk integration.',
    bullets: [
      'Automated ticket management with prioritized responses',
      'Reporting and analytics for support workflows',
      'Integration with remote desktop, Office 365, and Teams',
    ],
  },
  {
    id: 'helpdesk',
    title: 'Helpdesk / Field Services',
    summary: 'Remote and onsite desktop support across Office 365 and Teams.',
    bullets: [
      'Remote desktop support',
      'Office 365 & Teams suite assistance',
      'General desktop support',
      'Onsite support',
    ],
  },
  {
    id: 'onsite-weekly',
    title: 'Weekly Onsite Maintenance',
    summary: 'Recurring onsite checks for conference rooms and security cameras.',
    bullets: [
      'Conference room AV & connectivity function checks',
      'Security camera clarity and functionality checks',
      'Issue reporting and physical-maintenance suggestions',
    ],
  },
]
