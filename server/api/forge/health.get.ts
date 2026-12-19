import { checkHealth } from '../../utils/forgeHealth'

/** Uptime check: 200 when the site and (if configured) the database work, 503 otherwise. */
export default defineEventHandler(async (event) => {
  const report = await checkHealth(event)
  if (report.status !== 'ok') setResponseStatus(event, 503)
  return report
})
