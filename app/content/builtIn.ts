import { SITE_CONFIG } from '~/config/site'
import type { ContentBundle, SiteSettings } from '~/types/cms'
import { ARTICLES } from './articles'
import { CAREER_POSITIONS } from './careers'
import { INDUSTRIES } from './industries'
import { PROJECTS } from './projects'
import { SERVICES } from './services'
import { TEAM_MEMBERS } from './team'

const contact = SITE_CONFIG.demoContact

export const builtInSettings: SiteSettings = {
  id: 'site',
  contact: {
    email: contact.email,
    phone: contact.phone,
    city: { ...contact.city },
    address: { ...contact.address },
    hours: { ...contact.hours },
    coordinates: contact.coordinates,
  },
}

/**
 * The content shipped with the site. Used when the CMS is switched off (demo and static
 * builds), and imported once into the CMS by an administrator.
 */
export const builtInContent: ContentBundle = {
  services: SERVICES,
  industries: INDUSTRIES,
  projects: PROJECTS,
  team: TEAM_MEMBERS,
  careers: CAREER_POSITIONS,
  articles: ARTICLES,
  settings: [builtInSettings],
}
