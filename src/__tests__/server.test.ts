// @vitest-environment node
import { IncomingMessage } from 'node:http'
import { Socket } from 'node:net'
import { describe, expect, test } from 'vitest'
import Internationalization from '../index'

function request(headers: IncomingMessage['headers']): IncomingMessage {
  const message = new IncomingMessage(new Socket())
  message.headers = headers
  return message
}

describe('Internationalization on the server', () => {
  const i18n = new Internationalization(['en', 'de', 'it'], 'en')

  test('falls back without a DOM and without a request', () => {
    expect(i18n.detectBrowserLanguage()).toBe('en')
    expect(i18n.detectLanguage()).toBe('en')
  })

  test('does nothing when setting a language without a DOM', () => {
    expect(() => {
      i18n.setLanguage('de')
    }).not.toThrow()
  })

  test('reads the language from the request cookie', () => {
    expect(
      i18n.detectLanguage(request({ cookie: 'foo=bar; language=it' })),
    ).toBe('it')
  })

  test('reads the language from the cookie with a custom name', () => {
    const custom = new Internationalization(['en', 'de'], 'en', 'lang')
    expect(custom.detectLanguage(request({ cookie: 'lang=de' }))).toBe('de')
  })

  test('reads a supported language from the Accept-Language header', () => {
    expect(
      i18n.detectLanguage(request({ 'accept-language': 'fr-FR,fr,de;q=0.5' })),
    ).toBe('de')
  })

  test('falls back for an Accept-Language header without a supported language', () => {
    expect(
      i18n.detectLanguage(request({ 'accept-language': 'fr-FR,fr;q=0.9,*' })),
    ).toBe('en')
  })

  test('falls back for a request without language information', () => {
    expect(i18n.detectLanguage(request({}))).toBe('en')
  })
})
