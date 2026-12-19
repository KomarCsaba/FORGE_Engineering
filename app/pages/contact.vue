<script setup lang="ts">
import { ArrowUpRight, CheckCircle2, Mail, MapPin, Phone } from '@lucide/vue'
import { contactFormSchema } from '~/utils/submissionSchema'
import type { LocaleCode } from '~/types/domain'
import { getLocalizedText } from '~/utils/formatting'

/**
 * Kapcsolatfelvételi oldal (/contact) fiktív adatokkal és helyben maradó demonstrációs űrlappal.
 */
const { locale, t } = useI18n()
const localePath = useLocalePath()
const currentLocale = computed<LocaleCode>(() => (locale.value === 'en' ? 'en' : 'hu'))
const { industries: INDUSTRIES } = await useForgeContent('industries')
const contact = useSiteContact()
const config = useRuntimeConfig()
const live = computed(() => String(config.public.inquiriesEnabled) === 'true' && String(config.public.contactEnabled) === 'true')
const acknowledged = ref(false)
const { busy, error, reference, send } = useForgeSubmission()
const { trackEvent } = useForgeAnalytics()

useForgeSeo(() => ({
  title: t('contactPage.title'),
  description: t('contactPage.subtitle'),
}))

const form = reactive({
  company: '',
  name: '',
  email: '',
  message: '',
})

const formErrors = ref<Record<string, string>>({})
const submitted = ref(false)

function clearContactFieldError(field: 'company' | 'name' | 'email' | 'message') {
  if (formErrors.value[field]) {
    const { [field]: _removed, ...rest } = formErrors.value
    formErrors.value = rest
  }
}

function focusFirstContactError(errors: Record<string, string>) {
  const idMap: Record<string, string> = {
    company: 'contact-company',
    name: 'contact-name',
    email: 'contact-email',
    message: 'contact-message',
  }
  nextTick(() => {
    for (const key of Object.keys(idMap)) {
      if (errors[key]) {
        document.getElementById(idMap[key]!)?.focus()
        break
      }
    }
  })
}

async function handleSubmit() {
  if (busy.value) return
  submitted.value = false
  error.value = ''
  const result = contactFormSchema.safeParse(form)
  if (!result.success) {
    const nextErrors: Record<string, string> = {}
    for (const issue of result.error.issues) {
      const key = String(issue.path[0] ?? '')
      nextErrors[key] = t('submissions.invalidField')
    }
    formErrors.value = nextErrors
    focusFirstContactError(nextErrors)
    return
  }

  formErrors.value = {}
  if (live.value) {
    if (!acknowledged.value) { error.value = 'inquiryLive.ackRequired'; return }
    if (!await send({ kind: 'contact', locale: currentLocale.value, acknowledged: true, payload: result.data })) return
  }
  submitted.value = true
  trackEvent('contact_submitted', {
    locale: currentLocale.value,
    mode: live.value ? 'live' : 'demo',
  })
  // Demonstrációs űrlap: az adatokat töröljük lezáráskor, nem küldjük sehova
  form.company = ''
  form.name = ''
  form.email = ''
  form.message = ''
  acknowledged.value = false
}
</script>

<template>
  <div>
    <section class="forge-grid-dark border-b border-[#383D43] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-6">
        <UiForgeSectionHeader
          :eyebrow="t(live ? 'submissions.contactTitle' : 'contactPage.eyebrow')"
          :title="t(live ? 'submissions.contactTitle' : 'contactPage.title')"
          :subtitle="t(live ? 'submissions.contactSubtitle' : 'contactPage.subtitle')"
          as="h1"
          theme="dark"
          class="!mb-0"
        />
        <UiForgeDemoBanner :text="t('contactPage.disclaimer')" />
        <UiForgeMaintenanceNotice />
      </div>
    </section>

    <section class="bg-[#F1F1ED] text-[#181A1D] py-14 lg:py-20">
      <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <!-- Bal oszlop: Fiktív adatok és szolgáltatási területek -->
        <div class="lg:col-span-5 space-y-6">
          <div class="p-6 border border-[#181A1D] bg-[#F5F5F2] space-y-4">
            <h2 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#9E3304]">
              {{ t('contactPage.hqLabel') }}
            </h2>
            <p class="font-display text-2xl font-bold uppercase text-[#181A1D]">
              {{ contact.city[currentLocale] }}
            </p>
            <div class="space-y-2.5 text-sm text-[#43474D]">
              <p class="flex items-start gap-2.5">
                <MapPin class="w-4 h-4 text-[#9E3304] shrink-0 mt-1" aria-hidden="true" />
                <span>{{ contact.address[currentLocale] }}</span>
              </p>
              <p class="flex items-center gap-2.5 font-mono-tech text-xs">
                <Mail class="w-4 h-4 text-[#9E3304] shrink-0" aria-hidden="true" />
                <span>{{ contact.email }}</span>
              </p>
              <p class="flex items-center gap-2.5 font-mono-tech text-xs">
                <Phone class="w-4 h-4 text-[#9E3304] shrink-0" aria-hidden="true" />
                <span>{{ contact.phone }}</span>
              </p>
            </div>
            <p class="pt-3 border-t border-[#181A1D]/15 font-mono-tech text-xs text-[#52575E]">
              {{ contact.coordinates }} · {{ contact.hours[currentLocale] }}
            </p>
          </div>

          <div class="p-6 border border-[#181A1D]/20 bg-[#F5F5F2] space-y-3">
            <h2 class="font-mono-tech text-xs font-semibold uppercase tracking-wider text-[#52575E]">
              {{ t('contactPage.areasLabel') }}
            </h2>
            <div class="flex flex-wrap gap-1.5">
              <span
                v-for="ind in INDUSTRIES"
                :key="ind.id"
                class="px-2.5 py-1 border border-[#181A1D]/25 bg-[#F1F1ED] font-mono-tech text-xs"
              >
                {{ getLocalizedText(ind.name, currentLocale) }}
              </span>
            </div>
          </div>

          <div class="p-6 bg-[#17191C] text-[#F5F5F2] border border-[#181A1D] space-y-3">
            <p class="font-mono-tech text-xs uppercase text-[#FF641E]">
              {{ t('quote.eyebrow') }}
            </p>
            <p class="text-sm text-[#D4D5D0]">{{ t('home.closingCta.subtitle') }}</p>
            <NuxtLink :to="localePath('/request-quote')" class="forge-btn-primary w-full justify-between">
              <span>{{ t('nav.requestQuote') }}</span>
              <ArrowUpRight class="w-4 h-4" aria-hidden="true" />
            </NuxtLink>
          </div>
        </div>

        <!-- Jobb oszlop: Demonstrációs üzenetküldő űrlap -->
        <div class="lg:col-span-7 p-6 sm:p-8 border border-[#181A1D] bg-[#F5F5F2]">
          <h2 class="font-display text-3xl font-bold uppercase text-[#181A1D] mb-6">
            {{ t(live ? 'submissions.contactTitle' : 'contactPage.formTitle') }}
          </h2>

          <div v-if="submitted" role="status" class="mb-6 p-5 border border-[#FF641E] bg-[#17191C] text-[#F5F5F2] flex items-start gap-3">
            <CheckCircle2 class="w-5 h-5 text-[#FF641E] shrink-0 mt-0.5" aria-hidden="true" />
            <p class="text-sm leading-relaxed">{{ live ? t('submissions.received', { reference }) : t('contactPage.formSuccess') }}</p>
          </div>

          <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
            <fieldset :disabled="busy" class="space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="contact-company" class="block font-mono-tech text-xs uppercase text-[#181A1D] mb-1.5">
                  {{ t(live ? 'inquiryLive.companyName' : 'contactPage.formCompany') }} *
                </label>
                <input
                  id="contact-company"
                  v-model="form.company"
                  type="text"
                  maxlength="200" autocomplete="organization" required :aria-invalid="!!formErrors.company" :aria-describedby="formErrors.company ? 'contact-company-error' : undefined"
                  class="w-full px-3.5 py-2.5 bg-white border border-[#181A1D]/30 text-sm text-[#181A1D] focus:border-[#FF641E]"
                  @input="clearContactFieldError('company')"
                >
                <p v-if="formErrors.company" id="contact-company-error" role="alert" class="mt-1 text-xs text-[#9E3304] font-mono-tech">
                  {{ formErrors.company }}
                </p>
              </div>

              <div>
                <label for="contact-name" class="block font-mono-tech text-xs uppercase text-[#181A1D] mb-1.5">
                  {{ t('contactPage.formName') }} *
                </label>
                <input
                  id="contact-name"
                  v-model="form.name"
                  type="text"
                  maxlength="200" autocomplete="name" required :aria-invalid="!!formErrors.name" :aria-describedby="formErrors.name ? 'contact-name-error' : undefined"
                  class="w-full px-3.5 py-2.5 bg-white border border-[#181A1D]/30 text-sm text-[#181A1D] focus:border-[#FF641E]"
                  @input="clearContactFieldError('name')"
                >
                <p v-if="formErrors.name" id="contact-name-error" role="alert" class="mt-1 text-xs text-[#9E3304] font-mono-tech">
                  {{ formErrors.name }}
                </p>
              </div>
            </div>

            <div>
              <label for="contact-email" class="block font-mono-tech text-xs uppercase text-[#181A1D] mb-1.5">
                {{ t('contactPage.formEmail') }} *
              </label>
              <input
                id="contact-email"
                v-model="form.email"
                type="email"
                maxlength="254" autocomplete="email" required :aria-invalid="!!formErrors.email" :aria-describedby="formErrors.email ? 'contact-email-error' : undefined"
                class="w-full px-3.5 py-2.5 bg-white border border-[#181A1D]/30 text-sm text-[#181A1D] focus:border-[#FF641E]"
                @input="clearContactFieldError('email')"
              >
              <p v-if="formErrors.email" id="contact-email-error" role="alert" class="mt-1 text-xs text-[#9E3304] font-mono-tech">
                {{ formErrors.email }}
              </p>
            </div>

            <div>
              <label for="contact-message" class="block font-mono-tech text-xs uppercase text-[#181A1D] mb-1.5">
                {{ t('contactPage.formMessage') }} *
              </label>
              <textarea
                id="contact-message"
                v-model="form.message"
                rows="5"
                maxlength="5000" required :aria-invalid="!!formErrors.message" :aria-describedby="formErrors.message ? 'contact-message-error' : undefined"
                class="w-full px-3.5 py-2.5 bg-white border border-[#181A1D]/30 text-sm text-[#181A1D] focus:border-[#FF641E]"
                @input="clearContactFieldError('message')"
              />
              <p v-if="formErrors.message" id="contact-message-error" role="alert" class="mt-1 text-xs text-[#9E3304] font-mono-tech">
                {{ formErrors.message }}
              </p>
            </div>

            <label v-if="live" class="flex gap-2 items-start text-sm"><input v-model="acknowledged" type="checkbox" required class="mt-1">{{ t('privacy.acknowledge') }}</label>
            <NuxtLink v-if="live" :to="localePath('/privacy')" target="_blank" rel="noopener noreferrer" class="inline-block text-[#9E3304] font-medium text-sm underline">{{ t('privacy.link') }}</NuxtLink>
            <p v-if="live" class="text-xs text-[#43474D] leading-relaxed">{{ t('submissions.nonBindingHint') }}</p>
            <div v-if="error" role="alert" class="p-3 border border-[#9E3304] bg-[#F1F1ED] space-y-2">
              <p class="text-sm text-[#9E3304]">{{ t(error) }}</p>
              <button type="submit" :disabled="busy" class="font-mono-tech text-xs uppercase font-semibold underline text-[#181A1D]">
                {{ t('submissions.retry') }}
              </button>
            </div>
            <button type="submit" :disabled="busy" class="forge-btn-primary disabled:opacity-50">
              {{ t(busy ? 'submissions.sending' : live ? 'submissions.send' : 'contactPage.formSubmit') }}
            </button>
            </fieldset>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>
