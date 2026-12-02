/**
 * Lokalizált szöveg-, szám-, méret- és dátumformázó segédfüggvények.
 */

import type {
  LocaleCode,
  LocalizedStringArray,
  LocalizedText,
  ProjectSizeCategory,
} from '~/types/domain'

export function getLocalizedText(text: LocalizedText, locale: LocaleCode): string {
  return text[locale] ?? text.hu
}

export function getLocalizedList(list: LocalizedStringArray, locale: LocaleCode): string[] {
  return list[locale] ?? list.hu
}

export function formatNumber(value: number, locale: LocaleCode): string {
  const intlLocale = locale === 'hu' ? 'hu-HU' : 'en-US'
  return new Intl.NumberFormat(intlLocale).format(value)
}

export function formatAreaSqm(area: number, locale: LocaleCode): string {
  return `${formatNumber(area, locale)} m²`
}

export function formatDateLocalized(
  isoDate: string,
  locale: LocaleCode,
  mode: 'short' | 'monthYear' | 'full' = 'monthYear',
): string {
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) {
    return isoDate
  }

  const intlLocale = locale === 'hu' ? 'hu-HU' : 'en-US'
  if (mode === 'monthYear') {
    return new Intl.DateTimeFormat(intlLocale, {
      year: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    }).format(parsed)
  }
  if (mode === 'short') {
    return new Intl.DateTimeFormat(intlLocale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      timeZone: 'UTC',
    }).format(parsed)
  }
  return new Intl.DateTimeFormat(intlLocale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed)
}

export function formatFileSize(bytes: number, locale: LocaleCode): string {
  if (bytes < 1024) {
    return `${bytes} B`
  }
  const kb = bytes / 1024
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`
  }
  const mb = kb / 1024
  const formatted = new Intl.NumberFormat(locale === 'hu' ? 'hu-HU' : 'en-US', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 2,
  }).format(mb)
  return `${formatted} MB`
}

/**
 * A bruttó alapterület alapján besorolja a projekt méretkategóriáját.
 */
export function getProjectSizeCategory(floorArea: number): ProjectSizeCategory {
  if (floorArea < 5000) return 'compact'
  if (floorArea < 15000) return 'medium'
  if (floorArea < 35000) return 'large'
  return 'mega'
}
