<script setup lang="ts">
import { SITE_CONFIG } from '~/config/site'

/** Shown on form pages while NUXT_PUBLIC_MAINTENANCE_MODE is on: forms are paused, direct contact still works. */
const { t } = useI18n()
const config = useRuntimeConfig()
const active = computed(() => String(config.public.maintenanceMode) === 'true' && String(config.public.inquiriesEnabled) === 'true')
</script>

<template>
  <UiForgeDemoBanner v-if="active" role="status" :text="t('maintenance.notice', { email: SITE_CONFIG.demoContact.email, phone: SITE_CONFIG.demoContact.phone })" />
</template>
