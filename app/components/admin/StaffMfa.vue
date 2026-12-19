<script setup lang="ts">
import type { StaffSession } from '~/types/staff'

const props = defineProps<{ staff: StaffSession }>()
const emit = defineEmits<{ updated: [staff: StaffSession]; signedOut: [] }>()
const { t } = useI18n()
const busy = ref(false)
const error = ref('')
const setupKey = ref('')
const factorId = ref(props.staff.factors.find(f => f.status === 'verified')?.id || '')
const code = ref('')
const verified = computed(() => props.staff.factors.filter(f => f.status === 'verified'))

async function enroll() {
  if (busy.value) return
  busy.value = true; error.value = ''; setupKey.value = ''; code.value = ''
  try {
    const result = await $fetch<{ factorId: string; secret: string }>('/api/forge/admin/mfa/enroll', { method: 'POST' })
    factorId.value = result.factorId; setupKey.value = result.secret
  } catch { error.value = 'staffSecurity.mfaError' } finally { busy.value = false }
}
async function verify() {
  if (busy.value || !factorId.value) return
  busy.value = true; error.value = ''
  try {
    const result = await $fetch<StaffSession>('/api/forge/admin/mfa/verify', { method: 'POST', body: { factorId: factorId.value, code: code.value } })
    setupKey.value = ''; code.value = ''; factorId.value = result.factors.find(f => f.status === 'verified')?.id || ''
    emit('updated', result)
  } catch { error.value = 'staffSecurity.codeError' } finally { busy.value = false; code.value = '' }
}
async function remove(id: string) {
  if (busy.value || !window.confirm(t('staffSecurity.removeConfirm'))) return
  busy.value = true; error.value = ''
  try { emit('updated', await $fetch<StaffSession>(`/api/forge/admin/mfa/${id}`, { method: 'DELETE' })) }
  catch { error.value = 'staffSecurity.mfaError' } finally { busy.value = false }
}
async function revoke() {
  if (busy.value || !window.confirm(t('staffSecurity.revokeConfirm'))) return
  busy.value = true; error.value = ''
  try { await $fetch('/api/forge/admin/session/revoke-all', { method: 'POST' }); emit('signedOut') }
  catch { error.value = 'inquiryAdmin.requestError' } finally { busy.value = false }
}
onBeforeUnmount(() => { setupKey.value = ''; code.value = '' })
</script>

<template>
  <section class="border border-[#383D43] bg-[#22252A] p-5 sm:p-7 space-y-5 max-w-2xl">
    <h2 class="font-display text-3xl font-bold uppercase">{{ t('staffSecurity.mfaTitle') }}</h2>
    <p class="text-sm text-[#D4D5D0]">{{ t(staff.mfaVerified ? 'staffSecurity.mfaActive' : 'staffSecurity.mfaRequired') }}</p>
    <ul v-if="verified.length && staff.mfaVerified" class="space-y-2">
      <li v-for="(factor, i) in verified" :key="factor.id" class="flex items-center justify-between gap-3 p-3 border border-[#383D43] text-sm"><span>{{ t('staffSecurity.authenticator', { number: i + 1 }) }}</span><button v-if="verified.length > 1" type="button" class="text-[#FF8A52] underline" :disabled="busy" @click="remove(factor.id)">{{ t('staffSecurity.remove') }}</button></li>
    </ul>
    <button v-if="!setupKey && (staff.mfaVerified || !verified.length)" type="button" class="forge-btn-primary disabled:opacity-50" :disabled="busy" @click="enroll">{{ t('staffSecurity.setupAuthenticator') }}</button>
    <div v-if="setupKey" class="space-y-3 border border-[#FF641E] p-4">
      <p class="text-sm">{{ t('staffSecurity.setupInstructions') }}</p>
      <code class="block font-mono-tech text-[#FF8A52] break-all select-all text-lg">{{ setupKey }}</code>
      <p class="text-xs text-[#D4D5D0]">{{ t('staffSecurity.secretWarning') }}</p>
    </div>
    <form v-if="setupKey || (!staff.mfaVerified && verified.length)" class="space-y-4" @submit.prevent="verify">
      <label v-if="!setupKey && verified.length > 1" class="block text-sm">{{ t('staffSecurity.chooseAuthenticator') }}<select v-model="factorId" class="mt-2 block w-full bg-[#17191C] border border-[#383D43] p-3"><option v-for="(factor, i) in verified" :key="factor.id" :value="factor.id">{{ t('staffSecurity.authenticator', { number: i + 1 }) }}</option></select></label>
      <label class="block text-sm">{{ t('staffSecurity.code') }}<input v-model="code" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required class="mt-2 block w-full bg-[#17191C] border border-[#383D43] p-3 font-mono-tech text-xl tracking-widest"></label>
      <button type="submit" :disabled="busy" class="forge-btn-primary disabled:opacity-50">{{ t('staffSecurity.verify') }}</button>
    </form>
    <p v-if="error" role="alert" class="text-sm text-[#FF8A52]">{{ t(error) }}</p>
    <div v-if="staff.mfaVerified" class="pt-4 border-t border-[#383D43]"><button type="button" :disabled="busy" class="forge-btn-secondary-dark disabled:opacity-50" @click="revoke">{{ t('staffSecurity.revokeAll') }}</button><p class="text-xs text-[#A2A8B0] mt-2">{{ t('staffSecurity.revokeHint') }}</p></div>
  </section>
</template>
