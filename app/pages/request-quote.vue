<script setup lang="ts">
/**
 * 8 lépéses B2B ajánlatkérési rendszer oldala (/request-quote).
 */
const { t } = useI18n()
const config = useRuntimeConfig()
const live = computed(() => String(config.public.inquiriesEnabled) === 'true')
const realCompany = computed(() => String(config.public.realCompanyMode) === 'true')

useForgeSeo(() => ({
  title: t('quote.title'),
  description: t(live.value ? 'inquiryLive.subtitle' : 'quote.subtitle'),
}))
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-12 lg:py-16">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <UiForgeSectionHeader
          :eyebrow="t(live ? 'inquiryLive.eyebrow' : 'quote.eyebrow')"
          :title="t('quote.title')"
          :subtitle="t(live ? 'inquiryLive.subtitle' : 'quote.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner v-if="!live" :text="t('quote.disclaimer')" />
        <UiForgeDemoBanner v-else-if="!realCompany" :text="t('staffSecurity.testingDisclaimer')" />
        <UiForgeMaintenanceNotice />
      </div>
    </section>

    <section class="bg-[#17191C] py-10 lg:py-14">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <QuoteWizard />
      </div>
    </section>
  </div>
</template>
