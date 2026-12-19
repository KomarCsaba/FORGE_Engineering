import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { baseCompile } from '@intlify/message-compiler'

type Messages = { [key: string]: string | Messages }
const load = (locale: string) => JSON.parse(readFileSync(new URL(`../i18n/locales/${locale}.json`, import.meta.url), 'utf8')) as Messages

function flatten(messages: Messages, prefix = ''): [string, string][] {
  return Object.entries(messages).flatMap(([key, value]) => typeof value === 'string' ? [[prefix + key, value] as [string, string]] : flatten(value, `${prefix}${key}.`))
}

describe('Locale messages', () => {
  const hu = flatten(load('hu'))
  const en = flatten(load('en'))

  it.each([['hu', hu], ['en', en]] as const)('every %s message compiles (e.g. a bare @ is a linked-message error)', (_locale, entries) => {
    const failures: string[] = []
    for (const [key, message] of entries) {
      baseCompile(message, { onError: error => { failures.push(`${key}: ${error.message}`) } })
    }
    expect(failures).toEqual([])
  })

  it('Hungarian and English define the same keys', () => {
    const huKeys = new Set(hu.map(([key]) => key))
    const enKeys = new Set(en.map(([key]) => key))
    expect([...huKeys].filter(key => !enKeys.has(key))).toEqual([])
    expect([...enKeys].filter(key => !huKeys.has(key))).toEqual([])
  })
})
