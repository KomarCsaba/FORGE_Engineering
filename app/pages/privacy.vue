<script setup lang="ts">
const { t } = useI18n()
const sections = ['scope', 'data', 'purpose', 'access', 'retention', 'rights', 'launch'] as const
useForgeSeo(() => ({ title: t('privacy.title'), description: t('privacy.intro'), forceNoIndex: true }))
function windowPrint() { window.print() }
</script>

<template>
  <div class="bg-[#17191C] min-h-screen">
    <section class="forge-grid-dark border-b border-[#383D43] py-12 lg:py-16">
      <div class="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-10 space-y-5">
        <UiForgeSectionHeader :eyebrow="t('privacy.eyebrow')" :title="t('privacy.title')" :subtitle="t('privacy.intro')" as="h1" theme="dark" class="!mb-0" />
        <UiForgeDemoBanner :text="t('privacy.demo')" />
      </div>
    </section>
    <article class="max-w-[1080px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-16 space-y-8">
      <div v-for="section in sections" :key="section" class="border-l-2 border-[#FF641E] pl-5 max-w-3xl space-y-2">
        <h2 class="font-display text-2xl font-bold text-[#F5F5F2]">{{ t('privacy.sections.' + section + '.title') }}</h2>
        <p class="text-[#D4D5D0] leading-relaxed whitespace-pre-line">{{ t('privacy.sections.' + section + '.body') }}</p>
      </div>
      <div class="text-sm space-y-3 border-t border-[#383D43] pt-5">
        <a href="https://eur-lex.europa.eu/eli/reg/2016/679/oj" target="_blank" rel="noopener noreferrer" class="text-[#FF8A52] underline">{{ t('privacy.gdpr') }}</a>
        <p><a href="https://www.naih.hu/" target="_blank" rel="noopener noreferrer" class="text-[#FF8A52] underline">{{ t('privacy.authority') }}</a></p>
      </div>
      <button type="button" class="forge-btn-secondary-dark print:hidden" @click="windowPrint">{{ t('privacy.print') }}</button>
    </article>
  </div>
</template>
