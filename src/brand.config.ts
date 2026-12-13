/**
 * THE ONLY FILE THAT CHANGES PER CLIENT.
 *
 * Every brand-specific value in the world lives here. Reskin the entire
 * experience by editing this object alone.
 */

export interface BrandService {
  title: string
  blurb: string
}

export interface BrandConfig {
  name: string
  wordmark: string
  tagline: string
  /** Shown only above the final building's portal. */
  secondaryLine: string
  worldName: string
  fonts: {
    display: string
    body: string
  }
  colors: {
    /** Max 4. Reserved exclusively for interactive and focal objects. */
    accents: string[]
    neutrals: string[]
    metal: string
  }
  light: {
    /** Warm key from the west, ~12 degrees above the horizon. */
    key: string
    /** Complement of the key. Every shadow in the world leans this way. */
    shadowTint: string
    /** Low-intensity fill from the east quarter. */
    fill: string
  }
  positioning: string[]
  voice: string[]
  services: BrandService[]
  ambientParticle: string
  worldEvent: string
  tokenName: string
  /** One token, singular, for interface copy. */
  tokenSingular: string
}

export const BRAND: BrandConfig = {
  name: 'Pulsenova',
  wordmark: 'Pulsenova',
  tagline: 'Made slowly. Shipped weekly.',
  secondaryLine: 'The work is the pitch.',
  worldName: 'The Slow Press',
  fonts: {
    display: 'Instrument Serif',
    body: 'Instrument Sans',
  },
  colors: {
    accents: ['#643335'],
    neutrals: ['#F2E9DB', '#E6DBC9', '#101820', '#2A323A', '#6E6259'],
    metal: '#8C7A5B',
  },
  light: {
    key: '#F0C98A',
    shadowTint: '#3B3A5C',
    fill: '#7C93A9',
  },
  positioning: [
    'An editorial Webflow studio for founder-led brands whose work already rests on decades of craft.',
    'One partner, one price, one promise. No account layer, no agency middle.',
    'The work is the pitch.',
  ],
  voice: [
    'Made slowly. Shipped weekly.',
    'Start with the reader, not the grid.',
    'Focus is saying no.',
    'Design is how it works.',
    'Simplicity is the reward for deep work.',
    'We observe behaviour, not survey opinions.',
    'Editorial craft meets engineering discipline.',
    'We hire conviction, not skill.',
  ],
  services: [
    {
      title: 'Discovery',
      blurb:
        'A week of async work and one session, or three weeks and an Ideabook. Positioning before pixels.',
    },
    {
      title: 'Foundation Build',
      blurb:
        'The editorial home itself. Brand and one landing page, or a full multilingual site. Six to twenty weeks.',
    },
    {
      title: 'Editorial Partnership',
      blurb:
        'The monthly rhythm. Weekly ship on Friday, monthly strategy, quarterly retrospective. Roster capped at three.',
    },
    {
      title: 'Launch Modules',
      blurb:
        'Cohort sprints, retreat launches, campaign weeks. Bounded work for a fixed moment.',
    },
    {
      title: 'Revenue Partnership',
      blurb:
        'An optional overlay. Five percent of attributed revenue over twelve months.',
    },
  ],
  ambientParticle: 'Paper fibre',
  worldEvent: 'The Friday Run',
  tokenName: 'Signatures',
  tokenSingular: 'Signature',
}
