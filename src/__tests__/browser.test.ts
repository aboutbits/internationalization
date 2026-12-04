import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import Internationalization from '../index'

function clearCookies(): void {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim()
    if (name) {
      document.cookie = `${name}=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT`
    }
  }
}

function mockBrowserLanguages(languages: string[]): void {
  vi.spyOn(navigator, 'languages', 'get').mockReturnValue(languages)
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(languages[0] ?? '')
}

describe('Internationalization in the browser', () => {
  let i18n: Internationalization<'en' | 'de' | 'it'>

  beforeEach(() => {
    i18n = new Internationalization(['en', 'de', 'it'], 'en')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    clearCookies()
  })

  test('detects a supported browser language', () => {
    mockBrowserLanguages(['it'])
    expect(i18n.detectBrowserLanguage()).toBe('it')
  })

  test('reduces a regional browser language to its language code', () => {
    mockBrowserLanguages(['de-AT', 'en-US'])
    expect(i18n.detectBrowserLanguage()).toBe('de')
  })

  test('compares browser languages case-insensitively', () => {
    mockBrowserLanguages(['DE'])
    expect(i18n.detectBrowserLanguage()).toBe('de')
  })

  test('falls back for an unsupported browser language', () => {
    mockBrowserLanguages(['fr-FR'])
    expect(i18n.detectBrowserLanguage()).toBe('en')
  })

  test('stores a supported language in the cookie', () => {
    i18n.setLanguage('de')
    expect(document.cookie).toContain('language=de')
  })

  test('stores the fallback language for an unsupported language', () => {
    i18n.setLanguage('fr')
    expect(document.cookie).toContain('language=en')
  })

  test('uses a custom cookie name', () => {
    const custom = new Internationalization(['en', 'de'], 'en', 'lang')
    custom.setLanguage('de')
    expect(document.cookie).toContain('lang=de')
    expect(custom.detectLanguage()).toBe('de')
  })

  test('prefers the cookie over the browser language', () => {
    mockBrowserLanguages(['it'])
    i18n.setLanguage('de')
    expect(i18n.detectLanguage()).toBe('de')
  })

  test('uses the browser language when no cookie is set', () => {
    mockBrowserLanguages(['it-IT'])
    expect(i18n.detectLanguage()).toBe('it')
  })
})
