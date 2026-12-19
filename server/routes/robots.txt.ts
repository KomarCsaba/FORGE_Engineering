import { buildRobotsTxt, isTruthyEnvFlag } from '../../app/utils/seo'

/**
 * Környezeti változótól függő robots.txt kiszolgálás.
 * Alapértelmezés szerint és staging/preview környezetben tiltja az indexelést;
 * éles engedélyezéskor is kizárja az admin, privacy, staff auth és API útvonalakat.
 */
export default defineEventHandler((event) => {
  const config = useRuntimeConfig(event)
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  setHeader(event, 'cache-control', 'public, max-age=0, s-maxage=300')

  return buildRobotsTxt({
    allowIndexing: isTruthyEnvFlag(config.public.allowIndexing),
    realCompanyMode: isTruthyEnvFlag(config.public.realCompanyMode),
    careersEnabled: isTruthyEnvFlag(config.public.careersEnabled),
    vercelEnv: process.env.VERCEL_ENV,
    siteUrl: config.public.siteUrl,
  })
})
