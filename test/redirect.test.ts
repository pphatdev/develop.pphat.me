import { describe, it, expect } from 'vitest'
import { redirectFor } from '../src/redirect'

describe('old domain redirect', () => {
  it('sends develop.pphat.me to the same path and query on pphat.dev', () => {
    expect(redirectFor(new URL('https://develop.pphat.me/docs?x=1#top'))).toBe('https://pphat.dev/docs?x=1#top')
    expect(redirectFor(new URL('http://develop.pphat.me/'))).toBe('https://pphat.dev/')
  })

  it('leaves pphat.dev and local hosts alone', () => {
    expect(redirectFor(new URL('https://pphat.dev/'))).toBeNull()
    expect(redirectFor(new URL('http://localhost:3000/'))).toBeNull()
  })
})
