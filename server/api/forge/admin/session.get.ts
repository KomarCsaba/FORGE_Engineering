import { publicStaff, requireForgeStaff } from '../../../utils/forgeStaff'

export default defineEventHandler(async event => publicStaff(await requireForgeStaff(event, { pendingMfa: true })))
